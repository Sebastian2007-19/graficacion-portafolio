
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ==========================================
// 1. CONFIGURACION GENERAL
// ==========================================

const escena = new THREE.Scene();

escena.background = new THREE.Color(0x030b18);
escena.fog = new THREE.Fog(0x030b18, 30, 75);

const camara = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    200
);

camara.position.set(0, 12, 27);

const renderizador = new THREE.WebGLRenderer({
    antialias: true
});

renderizador.setSize(window.innerWidth, window.innerHeight);
renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderizador.shadowMap.enabled = true;
renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
renderizador.toneMapping = THREE.ACESFilmicToneMapping;
renderizador.toneMappingExposure = 1.2;

document.body.appendChild(renderizador.domElement);

// ==========================================
// 2. CONTROLES DE CAMARA
// ==========================================

const controles = new OrbitControls(
    camara,
    renderizador.domElement
);

controles.enableDamping = true;
controles.dampingFactor = 0.05;
controles.maxPolarAngle = Math.PI / 2.05;
controles.minDistance = 5;
controles.maxDistance = 45;

controles.target.set(0, 2, 0);

// ==========================================
// 3. ILUMINACION
// ==========================================

escena.add(
    new THREE.AmbientLight(0x8bbfff, 1.1)
);

const luzPrincipal = new THREE.DirectionalLight(
    0xffffff,
    2.5
);

luzPrincipal.position.set(-10, 20, 12);
luzPrincipal.castShadow = true;
luzPrincipal.shadow.mapSize.set(2048, 2048);

escena.add(luzPrincipal);

function luzNeon(x, y, z, color, intensidad = 30) {

    const luz = new THREE.PointLight(
        color,
        intensidad,
        13
    );

    luz.position.set(x, y, z);
    escena.add(luz);

    return luz;
}

luzNeon(-10, 5, -3, 0x00aaff);
luzNeon(0, 5, -3, 0x00ff99);
luzNeon(10, 5, -3, 0xa855ff);

// ==========================================
// 4. MATERIALES
// ==========================================

const materialPiso = new THREE.MeshStandardMaterial({
    color: 0x17283d,
    metalness: 0.8,
    roughness: 0.3
});

const materialMetal = new THREE.MeshStandardMaterial({
    color: 0x52677f,
    metalness: 0.9,
    roughness: 0.25
});

const materialOscuro = new THREE.MeshStandardMaterial({
    color: 0x071321,
    metalness: 0.7,
    roughness: 0.3
});

function materialNeon(color) {

    return new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 1.5,
        metalness: 0.4,
        roughness: 0.2
    });
}

// ==========================================
// 5. FUNCION PARA CREAR OBJETOS
// ==========================================

function crearObjeto(geometria, material, x, y, z, padre = escena) {

    const objeto = new THREE.Mesh(geometria, material);

    objeto.position.set(x, y, z);
    objeto.castShadow = true;
    objeto.receiveShadow = true;

    padre.add(objeto);

    return objeto;
}

// ==========================================
// 6. PISO Y PAREDES
// ==========================================

crearObjeto(
    new THREE.BoxGeometry(32, 0.5, 22),
    materialPiso,
    0, -0.25, 0
);

// PAREDES LATERALES Y FONDO

crearObjeto(
    new THREE.BoxGeometry(32, 9, 0.5),
    materialOscuro,
    0, 4.5, -11
);

crearObjeto(
    new THREE.BoxGeometry(0.5, 9, 22),
    materialOscuro,
    -16, 4.5, 0
);

crearObjeto(
    new THREE.BoxGeometry(0.5, 9, 22),
    materialOscuro,
    16, 4.5, 0
);

// LINEAS LUMINOSAS DEL PISO

for (let i = -14; i <= 14; i += 2) {

    crearObjeto(
        new THREE.BoxGeometry(0.025, 0.025, 21),
        materialNeon(0x087fae),
        i, 0.015, 0
    );
}

// FRANJAS LUMINOSAS DE LAS PAREDES

for (let i = -12; i <= 12; i += 4) {

    crearObjeto(
        new THREE.BoxGeometry(0.08, 0.08, 0.08),
        materialNeon(0x00cfff),
        i, 7.8, -10.7
    );
}

// ==========================================
// 7. COLUMNAS TECNOLOGICAS
// ==========================================

for (let x of [-14, -5, 5, 14]) {

    crearObjeto(
        new THREE.BoxGeometry(0.6, 8, 0.6),
        materialMetal,
        x, 4, -9.5
    );

    crearObjeto(
        new THREE.BoxGeometry(0.12, 7.5, 0.12),
        materialNeon(0x00cfff),
        x, 4, -9.1
    );
}

// ==========================================
// 8. PANELES DE ESTACIONES
// ==========================================

const estaciones = [];

function crearTexto(texto, x, y, z, color = '#ffffff') {

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#071a2c';
    ctx.fillRect(0, 0, 1024, 256);

    ctx.strokeStyle = color;
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, 1008, 240);

    ctx.fillStyle = color;
    ctx.font = 'bold 75px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texto, 512, 128);

    const textura = new THREE.CanvasTexture(canvas);

    const letrero = crearObjeto(
        new THREE.PlaneGeometry(5, 1.25),
        new THREE.MeshBasicMaterial({
            map: textura,
            side: THREE.DoubleSide
        }),
        x, y, z
    );

    return letrero;
}

// ==========================================
// 9. CONSTRUCCION DE ESCRITORIOS
// ==========================================

function crearEscritorio(x, color) {

    const grupo = new THREE.Group();

    grupo.position.set(x, 0, -2);

    escena.add(grupo);

    // SUPERFICIE

    crearObjeto(
        new THREE.BoxGeometry(5, 0.25, 2.5),
        materialMetal,
        0, 1.5, 0,
        grupo
    );

    // FRANJA FRONTAL

    crearObjeto(
        new THREE.BoxGeometry(4.8, 0.08, 0.08),
        materialNeon(color),
        0, 1.45, 1.27,
        grupo
    );

    // PATAS

    for (const px of [-2.2, 2.2]) {

        for (const pz of [-1, 1]) {

            crearObjeto(
                new THREE.BoxGeometry(0.18, 1.5, 0.18),
                materialMetal,
                px, 0.75, pz,
                grupo
            );
        }
    }

    // PANTALLA

    crearObjeto(
        new THREE.BoxGeometry(2.4, 1.5, 0.15),
        materialOscuro,
        0, 2.45, -0.75,
        grupo
    );

    // AREA LUMINOSA DE LA PANTALLA

    const pantalla = crearObjeto(
        new THREE.PlaneGeometry(2.15, 1.25),
        materialNeon(color),
        0, 2.45, -0.66,
        grupo
    );

    pantalla.userData.informacion = {
        nombre: 'Pantalla interactiva',
        descripcion: 'Pantalla de trabajo de la estación tecnológica.',
        tecnologias: 'Programación | Sistemas | Desarrollo'
    };

    pantalla.userData.interactuable = true;

    // SOPORTE DEL MONITOR

    crearObjeto(
        new THREE.BoxGeometry(0.25, 0.65, 0.25),
        materialMetal,
        0, 1.8, -0.75,
        grupo
    );

    // TECLADO

    crearObjeto(
        new THREE.BoxGeometry(1.6, 0.1, 0.5),
        materialOscuro,
        0, 1.68, 0.55,
        grupo
    );

    // TECLAS

    for (let i = 0; i < 10; i++) {

        crearObjeto(
            new THREE.BoxGeometry(0.1, 0.025, 0.08),
            materialNeon(color),
            -0.65 + i * 0.14,
            1.74,
            0.45,
            grupo
        );
    }

    // TORRE DE COMPUTADORA

    crearObjeto(
        new THREE.BoxGeometry(0.65, 1.25, 0.75),
        materialOscuro,
        1.9, 2.1, 0,
        grupo
    );

    crearObjeto(
        new THREE.BoxGeometry(0.45, 0.75, 0.04),
        materialNeon(color),
        1.9, 2.1, 0.39,
        grupo
    );

    // BOTON DE ENCENDIDO

    crearObjeto(
        new THREE.SphereGeometry(0.09, 16, 16),
        materialNeon(color),
        1.9, 1.7, 0.41,
        grupo
    );

    return grupo;
}

// ==========================================
// 10. ESTACION FRONTEND
// ==========================================

function crearFrontend() {

    const grupo = crearEscritorio(-10, 0x00cfff);

    crearTexto(
        '01 - FRONTEND',
        -10, 5, -9.6,
        '#00dfff'
    );

    // VENTANAS DE CODIGO

    for (let i = 0; i < 3; i++) {

        crearObjeto(
            new THREE.BoxGeometry(0.75, 0.75, 0.12),
            materialNeon([0xff7733, 0x00ccff, 0x66ff99][i]),
            -11 + i, 3.8, -5
        );
    }

    // ESFERA DECORATIVA

    const esfera = crearObjeto(
        new THREE.SphereGeometry(0.65, 32, 32),
        new THREE.MeshStandardMaterial({
            color: 0x0088ff,
            metalness: 0.6,
            roughness: 0.15,
            wireframe: true
        }),
        -10, 3.6, -6
    );

    esfera.userData.animar = true;

    estaciones.push({
        nombre: 'FRONTEND',
        posicion: new THREE.Vector3(-10, 3, -2),
        descripcion: 'Área dedicada al diseño y desarrollo de interfaces web y aplicaciones.',
        tecnologias: 'HTML5 | CSS3 | JavaScript | Diseño web',
        objetos: [grupo, esfera]
    });
}

// ==========================================
// 11. ESTACION BACKEND
// ==========================================

function crearBackend() {

    const grupo = crearEscritorio(0, 0x00ff99);

    crearTexto(
        '02 - BACKEND',
        0, 5, -9.6,
        '#00ff99'
    );

    // RACK DE SERVIDORES

    const rack = new THREE.Group();
    rack.position.set(2.5, 0, -5);
    escena.add(rack);

    crearObjeto(
        new THREE.BoxGeometry(1.5, 3.6, 1),
        materialOscuro,
        0, 1.8, 0,
        rack
    );

    for (let i = 0; i < 4; i++) {

        crearObjeto(
            new THREE.BoxGeometry(1.3, 0.65, 0.08),
            materialMetal,
            0, 0.5 + i * 0.85, 0.55,
            rack
        );

        crearObjeto(
            new THREE.SphereGeometry(0.08, 12, 12),
            materialNeon(0x00ff99),
            -0.45, 0.5 + i * 0.85, 0.62,
            rack
        );
    }

    // ENGRANAJE DECORATIVO

    const engranaje = crearObjeto(
        new THREE.TorusGeometry(0.85, 0.12, 16, 48),
        materialNeon(0x00ff99),
        0, 4, -6
    );

    engranaje.userData.animar = true;

    // CONEXIONES

    for (let i = 0; i < 5; i++) {

        const punto = crearObjeto(
            new THREE.SphereGeometry(0.12, 16, 16),
            materialNeon(0x00ff99),
            1.7 + Math.sin(i) * 0.6,
            3 + i * 0.4,
            -4
        );

        punto.userData.animar = true;
    }

    estaciones.push({
        nombre: 'BACKEND',
        posicion: new THREE.Vector3(0, 3, -2),
        descripcion: 'Área encargada de la lógica, servidores, procesos y comunicación entre aplicaciones.',
        tecnologias: 'Node.js | APIs | Servidores | JavaScript',
        objetos: [grupo, rack, engranaje]
    });
}

// ==========================================
// 12. ESTACION BASES DE DATOS
// ==========================================

function crearBasesDatos() {

    const grupo = crearEscritorio(10, 0xa855ff);

    crearTexto(
        '03 - BASES DE DATOS',
        10, 5, -9.6,
        '#c58aff'
    );

    // CILINDROS DE ALMACENAMIENTO

    for (let i = 0; i < 3; i++) {

        const cilindro = crearObjeto(
            new THREE.CylinderGeometry(
                0.65, 0.65, 1.7, 32
            ),
            new THREE.MeshStandardMaterial({
                color: 0x6935b0,
                emissive: 0x35105f,
                emissiveIntensity: 0.8,
                metalness: 0.8,
                roughness: 0.2
            }),
            8.5 + i * 1.4,
            1.8,
            -5
        );

        cilindro.userData.interactuable = true;

        cilindro.userData.informacion = {
            nombre: 'Unidad de almacenamiento',
            descripcion: 'Representación tridimensional de un sistema de almacenamiento de datos.',
            tecnologias: 'SQL | MySQL | PostgreSQL | MongoDB'
        };
    }

    // TORO ANIMADO

    const toro = crearObjeto(
        new THREE.TorusGeometry(1.1, 0.08, 16, 80),
        materialNeon(0xb46aff),
        10, 4, -6
    );

    toro.userData.animar = true;

    // ICOSAEDROS FLOTANTES

    for (let i = 0; i < 3; i++) {

        const ico = crearObjeto(
            new THREE.IcosahedronGeometry(0.45, 1),
            materialNeon(0xc16bff),
            8.5 + i * 1.5,
            4 + i * 0.5,
            -3
        );

        ico.userData.animar = true;
    }

    estaciones.push({
        nombre: 'BASES DE DATOS',
        posicion: new THREE.Vector3(10, 3, -2),
        descripcion: 'Área dedicada a almacenar, organizar, consultar y proteger información.',
        tecnologias: 'SQL | MySQL | PostgreSQL | MongoDB',
        objetos: [grupo, toro]
    });
}

// ==========================================
// 13. EJECUTAR LAS TRES ESTACIONES
// ==========================================

crearFrontend();
crearBackend();
crearBasesDatos();

// ==========================================
// 14. DECORACION: OBJETOS FLOTANTES
// ==========================================

const objetosAnimados = [];

for (let i = 0; i < 5; i++) {

    const ico = crearObjeto(
        new THREE.IcosahedronGeometry(0.45, 1),
        materialNeon(0x00cfff),
        -12 + i * 6,
        7,
        -7
    );

    ico.userData.altura = ico.position.y;
    ico.userData.animar = true;

    objetosAnimados.push(ico);
}

// ==========================================
// 15. SISTEMA DE PARTICULAS
// ==========================================

const cantidad = 350;

const posiciones = new Float32Array(cantidad * 3);

for (let i = 0; i < cantidad; i++) {

    posiciones[i * 3] = (Math.random() - 0.5) * 30;
    posiciones[i * 3 + 1] = Math.random() * 9;
    posiciones[i * 3 + 2] = (Math.random() - 0.5) * 20;
}

const geometriaParticulas = new THREE.BufferGeometry();

geometriaParticulas.setAttribute(
    'position',
    new THREE.BufferAttribute(posiciones, 3)
);

const particulas = new THREE.Points(
    geometriaParticulas,
    new THREE.PointsMaterial({
        color: 0x45dfff,
        size: 0.045,
        transparent: true,
        opacity: 0.8
    })
);

escena.add(particulas);

// ==========================================
// 16. INTERACCION CON CLIC
// ==========================================

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

const panel = document.getElementById('panelEstacion');
const nombre = document.getElementById('nombreEstacion');
const descripcion = document.getElementById('descripcionEstacion');
const tecnologias = document.getElementById('tecnologias');

const objetosClicables = [];

escena.traverse((objeto) => {

    if (objeto.userData.interactuable) {
        objetosClicables.push(objeto);
    }
});

renderizador.domElement.addEventListener('click', (event) => {

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camara);

    const impactos = raycaster.intersectObjects(
        objetosClicables,
        false
    );

    if (impactos.length > 0) {

        const datos = impactos[0].object.userData.informacion;

        nombre.textContent = datos.nombre;
        descripcion.textContent = datos.descripcion;
        tecnologias.textContent = datos.tecnologias;

        panel.style.display = 'block';
    }
});

document.getElementById('cerrarPanel').onclick = () => {
    panel.style.display = 'none';
};

// ==========================================
// 17. RECORRIDO GUIADO
// ==========================================

let recorrido = false;
let indiceRecorrido = 0;
let tiempoRecorrido = 0;

const destinos = [
    new THREE.Vector3(-10, 7, 7),
    new THREE.Vector3(0, 7, 7),
    new THREE.Vector3(10, 7, 7)
];

document.getElementById('btnRecorrido').onclick = () => {

    recorrido = true;
    indiceRecorrido = 0;
    tiempoRecorrido = 0;

    panel.style.display = 'none';

    controles.enabled = false;
};

document.getElementById('btnLibre').onclick = () => {

    recorrido = false;
    controles.enabled = true;
};

document.getElementById('btnInicio').onclick = () => {

    recorrido = false;
    controles.enabled = true;

    camara.position.set(0, 12, 27);
    controles.target.set(0, 2, 0);

    controles.update();
    panel.style.display = 'none';
};

// ==========================================
// 18. MOVIMIENTO CON TECLADO
// ==========================================

const teclas = {};

window.addEventListener('keydown', (event) => {

    teclas[event.key.toLowerCase()] = true;
});

window.addEventListener('keyup', (event) => {

    teclas[event.key.toLowerCase()] = false;
});

function movimientoTeclado() {

    if (!controles.enabled) return;

    const velocidad = 0.15;

    if (teclas['w']) camara.position.z -= velocidad;
    if (teclas['s']) camara.position.z += velocidad;
    if (teclas['a']) camara.position.x -= velocidad;
    if (teclas['d']) camara.position.x += velocidad;
}

// ==========================================
// 19. ANIMACION GENERAL
// ==========================================

const reloj = new THREE.Clock();

function animar() {

    requestAnimationFrame(animar);

    const tiempo = reloj.getElapsedTime();

    // OBJETOS FLOTANTES

    objetosAnimados.forEach((objeto, i) => {

        objeto.rotation.x += 0.008;
        objeto.rotation.y += 0.015;

        objeto.position.y =
            objeto.userData.altura +
            Math.sin(tiempo * 1.5 + i) * 0.25;
    });

    // ANIMAR OBJETOS MARCADOS

    escena.traverse((objeto) => {

        if (objeto.userData.animar && !objetosAnimados.includes(objeto)) {

            objeto.rotation.y += 0.012;

            objeto.position.y +=
                Math.sin(tiempo * 2) * 0.001;
        }
    });

    // PARTICULAS

    particulas.rotation.y = tiempo * 0.025;

    // MOVIMIENTO LIBRE

    movimientoTeclado();

    // RECORRIDO AUTOMATICO

    if (recorrido) {

        const destino = destinos[indiceRecorrido];

        camara.position.lerp(destino, 0.025);

        const objetivo = estaciones[indiceRecorrido].posicion;

        controles.target.lerp(objetivo, 0.025);

        tiempoRecorrido += reloj.getDelta();

        if (camara.position.distanceTo(destino) < 0.5) {

            indiceRecorrido++;

            if (indiceRecorrido >= destinos.length) {

                indiceRecorrido = 0;
            }
        }
    }

    controles.update();

    renderizador.render(escena, camara);
}

// ==========================================
// 20. ADAPTACION DE PANTALLA
// ==========================================

window.addEventListener('resize', () => {

    camara.aspect = window.innerWidth / window.innerHeight;

    camara.updateProjectionMatrix();

    renderizador.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

// ==========================================
// 21. INICIAR PROYECTO
// ==========================================

document.getElementById('cargando').style.display = 'none';

animar();

console.log('LABORATORIO VIRTUAL 3D INICIADO');
console.log('Estaciones: Frontend, Backend y Bases de Datos');
