import os
from flask import Flask, render_template, request, redirect, url_for, flash
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config['SECRET_KEY'] = '123456'
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://cc5002:programacionweb@localhost:3306/tarea2'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# configuración para subir archivos (16MB máximo)
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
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
    hora_inicio = db.Column(db.String(5), nullable=False)  # formato HH:MM
    duracion = db.Column(db.String(5), nullable=False)     # formato HH:MM
    tipo = db.Column(db.Enum('arte', 'deporte', 'tecnología', 'social', 'recreación', 'otra', name='tipos_actividad'), nullable=False)
    nombre = db.Column(db.String(45), nullable=False)
    descripcion = db.Column(db.Text(500), nullable=True)
    
    # una actividad tiene muchas fotos
    fotos = db.relationship('Foto', backref='actividad', lazy=True, cascade='all, delete-orphan')
 
 
class Foto(db.Model):
    """Tabla de fotos/videos asociados a cada actividad"""
    __tablename__ = 'foto'
    id = db.Column(db.Integer, primary_key=True)
    ruta_archivo = db.Column(db.String(300), nullable=False)   # ruta en servidor
    nombre_archivo = db.Column(db.String(300), nullable=False)  # nombre original
    actividad_id = db.Column(db.Integer, db.ForeignKey('actividad.id'), nullable=False)

# rutas
@app.route('/')
def index():
    ultimos_miembros = Miembro.query.order_by(Miembro.fecha_registro.desc()).limit(5).all()
    return render_template('index.html', miembros=ultimos_miembros)

@app.route('/registro')
def registro():
    return render_template('registro.html')

@app.route('/listado')
def listado():
    return render_template('listado.html')

@app.route('/detalle')
def detalle():
    return render_template('detalle.html')

@app.route('/estadisticas')
def estadisticas():
    return render_template('estadisticas.html')

if __name__ == '__main__':    
    app.run(debug=True)