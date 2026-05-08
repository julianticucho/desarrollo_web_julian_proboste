import os
from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.config['SECRET_KEY'] = '123456'
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://cc5002:programacionweb@localhost:3306/tarea2'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# configuración para subir archivos (16MB máximo)
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static', 'uploads')
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# modelos sqlalchemy
class Region(db.Model):
    """Tabla de regiones de Chile"""
    __tablename__ = 'region'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(200), nullable=False)
    
    # una región tiene muchas comunas
    comunas = db.relationship('Comuna', backref='region', lazy=True)
 
 
class Comuna(db.Model):
    """Tabla de comunas, cada una pertenece a una región"""
    __tablename__ = 'comuna'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(200), nullable=False)
    region_id = db.Column(db.Integer, db.ForeignKey('region.id'), nullable=False)
    
    # una comuna tiene muchos miembros
    miembros = db.relationship('Miembro', backref='comuna', lazy=True)
 
 
class Miembro(db.Model):
    """Tabla de miembros registrados en el sistema"""
    __tablename__ = 'miembro'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(80), nullable=False)
    telefono = db.Column(db.String(15), nullable=False)
    fecha_registro = db.Column(db.DateTime, nullable=False)
    comuna_id = db.Column(db.Integer, db.ForeignKey('comuna.id'), nullable=False) 
    
    # un miembro tiene muchas actividades
    actividades = db.relationship('Actividad', backref='miembro', lazy=True, cascade='all, delete-orphan')
 
 
class Actividad(db.Model):
    """Tabla de actividades que publica cada miembro"""
    __tablename__ = 'actividad'
    id = db.Column(db.Integer, primary_key=True)
    miembro_id = db.Column(db.Integer, db.ForeignKey('miembro.id'), nullable=False)
    dia = db.Column(db.Enum('lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo', name='dias_semana'), nullable=False)
    hora_inicio = db.Column(db.String(5), nullable=False) 
    duracion = db.Column(db.String(5), nullable=False)     
    tipo = db.Column(db.Enum('arte', 'deporte', 'tecnología', 'social', 'recreación', 'otra', name='tipos_actividad'), nullable=False)
    nombre = db.Column(db.String(45), nullable=False)
    descripcion = db.Column(db.Text(500), nullable=True)
    
    # una actividad tiene muchas fotos
    fotos = db.relationship('Foto', backref='actividad', lazy=True, cascade='all, delete-orphan')
 
 
class Foto(db.Model):
    """Tabla de fotos/videos asociados a cada actividad"""
    __tablename__ = 'foto'
    id = db.Column(db.Integer, primary_key=True)
    ruta_archivo = db.Column(db.String(300), nullable=False)  
    nombre_archivo = db.Column(db.String(300), nullable=False)  
    actividad_id = db.Column(db.Integer, db.ForeignKey('actividad.id'), nullable=False)

# rutas
@app.route('/')
def index():
    ultimos_miembros = Miembro.query.order_by(Miembro.fecha_registro.desc()).limit(5).all()
    return render_template('index.html', miembros=ultimos_miembros)

@app.route('/registro')
def registro():
    regiones = Region.query.order_by(Region.id).all()
    return render_template('registro.html', regiones=regiones)

@app.route('/api/comunas/<int:region_id>')
def api_comunas(region_id):
    comunas = Comuna.query.filter_by(region_id=region_id).order_by(Comuna.nombre).all()
    return jsonify([{'id': c.id, 'nombre': c.nombre} for c in comunas])

@app.route('/registrar', methods=['POST'])
def registrar():
    errores = []

    # obtener datos de miembro y
    # validar datos de miembro
    nombre = request.form.get('nombre', '').strip()
    email = request.form.get('email', '').strip()
    telefono = request.form.get('telefono', '').strip()
    comuna_id = request.form.get('comuna', '')
    
    if len(nombre) < 3:
        errores.append("El nombre debe tener al menos 3 caracteres")
    if not email or '@' not in email:
        errores.append("El email no es válido")
    if not telefono:
        errores.append("El teléfono es obligatorio")
    if not comuna_id:
        errores.append("Debes seleccionar una comuna")
    
    # obtener arrays de actividades y
    # validar cada actividad
    nombres_act = request.form.getlist('nombre_act[]')
    tipos_act = request.form.getlist('tipo_actividad[]')
    descripciones = request.form.getlist('descripcion[]')
    dias = request.form.getlist('dia[]')
    horas_inicio = request.form.getlist('hora_inicio[]')
    duraciones = request.form.getlist('duracion[]')

    for i, (nombre_act, tipo_act, dia) in enumerate(zip(nombres_act, tipos_act, dias)):
        act_num = i + 1
        if len(nombre_act.strip()) < 3:
            errores.append(f"Actividad {act_num}: El nombre debe tener al menos 3 caracteres")
        if not tipo_act:
            errores.append(f"Actividad {act_num}: Debes seleccionar un tipo de actividad")
        if not dia:
            errores.append(f"Actividad {act_num}: Debes seleccionar un día")
    
    # si hay errores, renderizar formulario con errores
    # si no, crear miembro y actividades
    if errores:
        regiones = Region.query.order_by(Region.id).all()
        return render_template('registro.html', regiones=regiones, errores=errores)
    
    try:
        # crear miembro con los campos que 
        # ya fueron validados
        nuevo_miembro = Miembro(
            nombre=nombre,
            email=email,
            telefono=telefono,
            comuna_id=int(comuna_id),
            fecha_registro=datetime.now()
        )
        db.session.add(nuevo_miembro)
        db.session.flush()
        
        for i, (nombre_act, tipo_act, descripcion, dia, hora_inicio, duracion) in enumerate(
            zip(nombres_act, tipos_act, descripciones, dias, horas_inicio, duraciones)
        ):
            nueva_actividad = Actividad(
                miembro_id=nuevo_miembro.id,
                nombre=nombre_act.strip(),
                descripcion=descripcion.strip() if descripcion else None,
                dia=dia,
                hora_inicio=hora_inicio,
                duracion=duracion,
                tipo=tipo_act
            )
            db.session.add(nueva_actividad)
            db.session.flush()
            
            # procesar fotos de esta actividad específica
            # cada actividad tiene su propio nombre de input: fotos_act_0[], fotos_act_1[], etc.
            archivos_actividad = request.files.getlist(f'fotos_act_{i}[]')
            for archivo in archivos_actividad:
                if archivo and archivo.filename:
                    filename = secure_filename(archivo.filename)
                    nombre_base, extension = os.path.splitext(filename)
                    filename_unico = f"{nombre_base}_act{nueva_actividad.id}{extension}"
                    ruta = os.path.join(app.config['UPLOAD_FOLDER'], filename_unico)
                    archivo.save(ruta)
                    
                    foto = Foto(
                        actividad_id=nueva_actividad.id,
                        nombre_archivo=filename_unico,
                        ruta_archivo=filename_unico
                    )
                    db.session.add(foto)
        
        db.session.commit()
        flash('¡Registro exitoso!', 'success')
        return redirect(url_for('index'))
        
    except Exception as e:
        db.session.rollback()
        flash(f'Error: {str(e)}', 'error')
        regiones = Region.query.order_by(Region.id).all()
        return render_template('registro.html', regiones=regiones, errores=[str(e)])


@app.route('/listado')
def listado():
    page = request.args.get('page', 1, type=int)
    per_page = 5  
    buscar = request.args.get('buscar', '')
    filtro_comuna = request.args.get('filtro_comuna', '')
    comunas = Comuna.query.order_by(Comuna.nombre).all()
    query = Miembro.query
    
    if buscar:
        query = query.filter(
            db.or_(
                Miembro.nombre.contains(buscar),
                Miembro.email.contains(buscar)
            )
        )
    
    if filtro_comuna:
        query = query.filter(Miembro.comuna_id == int(filtro_comuna))
    
    query = query.order_by(Miembro.fecha_registro.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    miembros = pagination.items
    
    return render_template(
        'listado.html', 
        miembros=miembros, 
        pagination=pagination,
        buscar=buscar,
        filtro_comuna=filtro_comuna,
        comunas=comunas
    )

@app.route('/detalle')
def detalle():
    id = request.args.get('id', type=int)
    
    if not id:
        flash('ID de miembro no válido', 'error')
        return redirect(url_for('listado'))

    miembro = Miembro.query.get_or_404(id)
    actividades = Actividad.query.filter_by(miembro_id=id).all()
    for act in actividades:
        act.fotos = Foto.query.filter_by(actividad_id=act.id).all()
    
    return render_template('detalle.html', miembro=miembro, actividades=actividades)

@app.route('/estadisticas')
def estadisticas():
    return render_template('estadisticas.html')

if __name__ == '__main__':    
    app.run(debug=True)