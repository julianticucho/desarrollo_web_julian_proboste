import os
from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.utils import secure_filename


# se inicializa la aplicación con configuraciones para:
# - conexión a base de datos MySQL mediante SQLAlchemy
# - clave secreta para mensajes flash
# - desactivación de tracking de modificaciones para optimizar recursos
app = Flask(__name__)
app.config['SECRET_KEY'] = '123456'
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://cc5002:programacionweb@localhost:3306/tarea2'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# los archivos (fotos y videos de actividades) se almacenan en
# static/uploads/ para que Flask pueda servirlos como archivos estáticos,
# se establece un límite de 16MB por seguridad y se crea el directorio
# automáticamente si no existe.
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static', 'uploads')
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# definición de las tablas de la base de datos usando ORM.
# tablas: Region, Comuna, Miembro, Actividad, Foto
class Region(db.Model):
    __tablename__ = 'region'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(200), nullable=False)
    comunas = db.relationship('Comuna', backref='region', lazy=True)
 
 
class Comuna(db.Model):
    __tablename__ = 'comuna'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(200), nullable=False)
    region_id = db.Column(db.Integer, db.ForeignKey('region.id'), nullable=False)
    miembros = db.relationship('Miembro', backref='comuna', lazy=True)
 
 
class Miembro(db.Model):
    __tablename__ = 'miembro'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(80), nullable=False)
    telefono = db.Column(db.String(15), nullable=False)
    fecha_registro = db.Column(db.DateTime, nullable=False)
    comuna_id = db.Column(db.Integer, db.ForeignKey('comuna.id'), nullable=False) 
    actividades = db.relationship('Actividad', backref='miembro', lazy=True, cascade='all, delete-orphan')
 
 
class Actividad(db.Model):
    __tablename__ = 'actividad'
    id = db.Column(db.Integer, primary_key=True)
    miembro_id = db.Column(db.Integer, db.ForeignKey('miembro.id'), nullable=False)
    dia = db.Column(db.Enum('lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo', name='dias_semana'), nullable=False)
    hora_inicio = db.Column(db.String(5), nullable=False) 
    duracion = db.Column(db.String(5), nullable=False)     
    tipo = db.Column(db.Enum('arte', 'deporte', 'tecnología', 'social', 'recreación', 'otra', name='tipos_actividad'), nullable=False)
    nombre = db.Column(db.String(45), nullable=False)
    descripcion = db.Column(db.Text(500), nullable=True)
    fotos = db.relationship('Foto', backref='actividad', lazy=True, cascade='all, delete-orphan')
 
 
class Foto(db.Model):
    __tablename__ = 'foto'
    id = db.Column(db.Integer, primary_key=True)
    ruta_archivo = db.Column(db.String(300), nullable=False)  
    nombre_archivo = db.Column(db.String(300), nullable=False)  
    actividad_id = db.Column(db.Integer, db.ForeignKey('actividad.id'), nullable=False)

# modelo de comentarios para la tarea 3
class Comentario(db.Model):
    __tablename__ = 'comentario'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(80), nullable=False)
    texto = db.Column(db.String(300), nullable=False)
    fecha = db.Column(db.DateTime, nullable=False)
    actividad_id = db.Column(db.Integer, db.ForeignKey('actividad.id'), nullable=False)
    actividad = db.relationship('Actividad', backref='comentarios', lazy=True)


# RUTAS DE LA APLICACIÓN - VISTAS PRINCIPALES

# PAGINA DE INICIO
# muestra los últimos 5 miembros registrados ordenados por fecha,
# esta página es la portada de la aplicación y da acceso a las
# demás funcionalidades (registro, listado, estadísticas).
@app.route('/')
def index():
    ultimos_miembros = Miembro.query.order_by(Miembro.fecha_registro.desc()).limit(5).all()
    return render_template('index.html', miembros=ultimos_miembros)


# REGISTRO Y API DE COMUNAS
# /registro: muestra el formulario con las regiones disponibles.
# el usuario selecciona región y mediante JavaScript se carga
# dinámicamente el select de comunas.
# /api/comunas/<int:region_id>: endpoint JSON que devuelve las
# comunas de una región específica, se utiliza para carga dinámica
# en el formulario de registro mediante fetch/AJAX.
@app.route('/registro')
def registro():
    regiones = Region.query.order_by(Region.id).all()
    return render_template('registro.html', regiones=regiones)

@app.route('/api/comunas/<int:region_id>')
def api_comunas(region_id):
    comunas = Comuna.query.filter_by(region_id=region_id).order_by(Comuna.nombre).all()
    return jsonify([{'id': c.id, 'nombre': c.nombre} for c in comunas])


# PROCESAMIENTO DEL FORMULARIO DE REGISTRO
# recibe los datos del formulario POST, valida server-side,
# crea el miembro y sus actividades, y procesa los archivos subidos.
# flujo:
# 1. validar datos del miembro (nombre, email, teléfono, comuna)
# 2. validar cada actividad (nombre_act, tipo_act, dia, hora_inicio, duracion)
# 3. si hay errores: mostrar formulario con mensajes
# 4. si todo OK: crear registros en BD, guardar archivos, redirigir a inicio
# las fotos se guardan con nombre único (nombre_act{id}.ext) para evitar
# colisiones y se almacenan solo el nombre de archivo en la DB.
@app.route('/registrar', methods=['POST'])
def registrar():
    errores = []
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
    
    if errores:
        regiones = Region.query.order_by(Region.id).all()
        return render_template('registro.html', regiones=regiones, errores=errores)
    
    try:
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


# LISTADO DE MIEMBROS CON PAGINACIÓN Y FILTROS
# muestra todos los miembros paginados (5 por página) con opciones de filtro:
# - búsqueda por nombre o email (búsqueda parcial con LIKE)
# - filtro por comuna específica
# la paginación usa paginate() y mantiene los parámetros
# de filtro al navegar entre páginas (links anterior/siguiente).
# los resultados se ordenan por fecha de registro descendente (más recientes primero).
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


# DETALLE DE UN MIEMBRO ESPECÍFICO
# muestra la información completa de un miembro incluyendo:
# - datos personales (nombre, email, teléfono, comuna, región)
# - fecha de registro
# - lista de actividades con sus fotos/videos
# recibe el ID del miembro por query y valida que sea entero.
# si no existe el ID o no es válido, redirige al listado con mensaje de error.
# usa get_or_404 para mostrar página 404 si el miembro no existe.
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


# API DE ESTADÍSTICAS
# endpoints JSON para alimentar los gráficos con Chart.js.
# cada endpoint ejecuta una consulta agregada y retorna datos
# en formato lista de objetos.

@app.route('/api/estadisticas/miembros-por-dia')
def api_miembros_por_dia():
    from sqlalchemy import func
    resultados = db.session.query(
        func.date(Miembro.fecha_registro).label('dia'),
        func.count(Miembro.id).label('total')
    ).group_by(func.date(Miembro.fecha_registro)).order_by(
        func.date(Miembro.fecha_registro)
    ).all()
    return jsonify([{'dia': str(r.dia), 'total': r.total} for r in resultados])


@app.route('/api/estadisticas/actividades-por-tipo')
def api_actividades_por_tipo():
    from sqlalchemy import func
    resultados = db.session.query(
        Actividad.tipo,
        func.count(Actividad.id).label('total')
    ).group_by(Actividad.tipo).all()
    return jsonify([{'tipo': r.tipo, 'total': r.total} for r in resultados])


@app.route('/api/estadisticas/actividades-por-comuna')
def api_actividades_por_comuna():
    from sqlalchemy import func
    resultados = db.session.query(
        Comuna.nombre.label('comuna'),
        func.count(Actividad.id).label('total')
    ).join(Miembro, Actividad.miembro_id == Miembro.id
    ).join(Comuna, Miembro.comuna_id == Comuna.id
    ).group_by(Comuna.id, Comuna.nombre).order_by(Comuna.nombre).all()
    return jsonify([{'comuna': r.comuna, 'total': r.total} for r in resultados])


# API DE COMENTARIOS
# endpoints JSON para agregar y listar comentarios de una actividad.
# GET retorna todos los comentarios, POST valida e inserta uno nuevo.

@app.route('/api/actividad/<int:actividad_id>/comentarios', methods=['GET'])
def api_comentarios(actividad_id):
    # traer todos los registros de la tabla Comentario cuyo actividad_id
    # coincida con el argumento de la URL y orderarlos por fecha del mas
    # antiguo al mas reciente
    comentarios = Comentario.query.filter_by(actividad_id=actividad_id).order_by(Comentario.fecha.asc()).all()
    return jsonify([{
        'id': c.id,
        'nombre': c.nombre,
        'texto': c.texto,
        'fecha': c.fecha.strftime('%d/%m/%Y %H:%M')
    } for c in comentarios])


@app.route('/api/actividad/<int:actividad_id>/comentario', methods=['POST'])
def api_agregar_comentario(actividad_id):
    # tomar los datos enviados desde el formulario y aplicar
    # los filtros de que el nombre debe tener entre 3 y 80 caracteres
    # y que el texto debe tener al menos 5 caracteres
    nombre = request.form.get('nombre', '').strip()
    texto = request.form.get('texto', '').strip()
    errores = []

    if len(nombre) < 3 or len(nombre) > 80:
        errores.append("El nombre debe tener entre 3 y 80 caracteres")
    if len(texto) < 5:
        errores.append("El texto del comentario debe tener al menos 5 caracteres")

    if errores:
        return jsonify({'success': False, 'errors': errores}), 400

    # si no hay errores, insertar el comentario en la base de datos
    # y devolver un JSON con el comentario insertado, hacer un try
    # excepcion para manejar errores en la base de datos
    try:
        comentario = Comentario(
            nombre=nombre,
            texto=texto,
            fecha=datetime.now(),
            actividad_id=actividad_id
        )
        db.session.add(comentario)
        db.session.commit()
        return jsonify({
            'success': True,
            'comentario': {
                'id': comentario.id,
                'nombre': comentario.nombre,
                'texto': comentario.texto,
                'fecha': comentario.fecha.strftime('%d/%m/%Y %H:%M')
            }
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'errors': [str(e)]}), 500


# ESTADÍSTICAS
# página que muestra los gráficos generados con Chart.js
# obteniendo datos desde los endpoints JSON.
@app.route('/estadisticas')
def estadisticas():
    return render_template('estadisticas.html')

if __name__ == '__main__':    
    app.run(debug=True)