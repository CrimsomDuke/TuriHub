

INSERT INTO Moneda (codigo, es_cripto)
VALUES ('USD', FALSE)
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO Pais (nombre)
VALUES ('Bolivia')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO ciudades (nombre, pais_id)
SELECT c.nombre, p.id
FROM pais p
JOIN (
    VALUES
        ('La Paz'),
        ('El Alto'),
        ('Santa Cruz de la Sierra'),
        ('Cochabamba'),
        ('Sucre'),
        ('Oruro'),
        ('Potosí'),
        ('Tarija'),
        ('Trinidad'),
        ('Cobija'),
        ('Riberalta'),
        ('Montero'),
        ('Quillacollo'),
        ('Yacuiba'),
        ('Camiri'),
        ('Villazón'),
        ('Uyuni'),
        ('Warnes'),
        ('Tupiza'),
        ('San Ignacio de Velasco'),
        ('San Borja'),
        ('Reyes'),
        ('San José de Chiquitos'),
        ('Ascensión de Guarayos'),
        ('Roboré'),
        ('Puerto Suárez'),
        ('Guayaramerín'),
        ('Viacha'),
        ('Caranavi'),
        ('Cliza'),
        ('Samaipata'),
        ('Vinto'),
        ('Tiquipaya'),
        ('Padilla'),
        ('Challapata'),
        ('Sorata')
) AS c(nombre)
ON TRUE
WHERE p.nombre = 'Bolivia';


INSERT INTO tipo_turismo(nombre)
VALUES
    ('Aventura'),
    ('Cultural'),
    ('Ecológico'),
    ('Gastronómico'),
    ('Histórico'),
    ('Relajación'),
    ('Deportes'),
    ('Vida Nocturna')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO estado_paquete(nombre)
VALUES
    ('ACTIVO'),
    ('EN PROCESO'),
    ('CANCELADO'),
    ('SOLICITADO'),
    ('FINALIZADO')
ON CONFLICT (nombre) DO NOTHING;
