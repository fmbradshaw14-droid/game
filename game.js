// Microsoft Flight Simulator - Web Edition
// Realistic Flight Simulator with Joystick Support

// Game State
let gameState = {
    aircraft: null,
    aircraftType: 'cessna', // 'cessna', 'fighter', 'airliner', 'helicopter'
    cameraMode: 'cockpit', // 'cockpit', 'external', 'chase'
    paused: false
};

// Three.js Scene Setup
let scene, camera, renderer;
let aircraft = null;
let terrain = null;
let skybox = null;
let clouds = [];

// Flight Physics
let flightData = {
    position: new THREE.Vector3(0, 1000, 0),
    velocity: new THREE.Vector3(0, 0, 0),
    rotation: new THREE.Euler(0, 0, 0),
    angularVelocity: new THREE.Vector3(0, 0, 0),
    
    // Flight parameters
    throttle: 0.0, // 0.0 to 1.0
    pitch: 0.0, // -1.0 to 1.0
    roll: 0.0, // -1.0 to 1.0
    yaw: 0.0, // -1.0 to 1.0
    
    // Aircraft state
    airspeed: 0, // knots
    altitude: 1000, // feet
    heading: 0, // degrees
    verticalSpeed: 0, // feet per minute
    angleOfAttack: 0,
    bankAngle: 0,
    
    // Engine
    engineRPM: 0,
    enginePower: 0
};

// Controls
let keys = {};
let mouse = { x: 0, y: 0, deltaX: 0, deltaY: 0 };
let joystick = null;
let joystickConnected = false;

// Aircraft Configurations
const aircraftConfigs = {
    cessna: {
        name: 'Cessna 172',
        maxSpeed: 140, // knots
        stallSpeed: 50,
        maxThrust: 160, // horsepower
        mass: 1100, // kg
        dragCoefficient: 0.05,
        liftCoefficient: 0.8,
        rollRate: 0.5,
        pitchRate: 0.3,
        yawRate: 0.2,
        color: 0xffffff
    },
    fighter: {
        name: 'F-16 Fighting Falcon',
        maxSpeed: 800,
        stallSpeed: 120,
        maxThrust: 29000, // pounds
        mass: 8500,
        dragCoefficient: 0.03,
        liftCoefficient: 1.2,
        rollRate: 2.0,
        pitchRate: 1.5,
        yawRate: 1.0,
        color: 0x888888
    },
    airliner: {
        name: 'Boeing 737',
        maxSpeed: 500,
        stallSpeed: 140,
        maxThrust: 27000,
        mass: 70000,
        dragCoefficient: 0.08,
        liftCoefficient: 1.0,
        rollRate: 0.3,
        pitchRate: 0.2,
        yawRate: 0.15,
        color: 0x0066cc
    },
    helicopter: {
        name: 'Bell 206',
        maxSpeed: 140,
        stallSpeed: 0,
        maxThrust: 420,
        mass: 1450,
        dragCoefficient: 0.06,
        liftCoefficient: 0.9,
        rollRate: 1.5,
        pitchRate: 1.5,
        yawRate: 2.0,
        color: 0x00ff00
    }
};

// Initialize Game
function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Sky blue
    scene.fog = new THREE.FogExp2(0x87CEEB, 0.00005);

    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 50000);
    camera.position.set(0, 5, 10);

    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('gameContainer').appendChild(renderer.domElement);

    // Setup lighting
    setupLighting();

    // Create environment
    createTerrain();
    createSkybox();
    createClouds();

    // Create aircraft
    createAircraft(gameState.aircraftType);

    // Setup controls
    setupControls();
    setupJoystick();

    // Setup UI
    setupUI();

    // Start game loop
    animate();

    // Hide loading screen
    setTimeout(() => {
        document.getElementById('loadingScreen').style.display = 'none';
        document.getElementById('mainMenu').style.display = 'block';
    }, 1000);
}

function setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // Sun (directional light)
    const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
    sunLight.position.set(1000, 2000, 1000);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 5000;
    sunLight.shadow.camera.left = -2000;
    sunLight.shadow.camera.right = 2000;
    sunLight.shadow.camera.top = 2000;
    sunLight.shadow.camera.bottom = -2000;
    scene.add(sunLight);

    // Hemisphere light for sky
    const hemiLight = new THREE.HemisphereLight(0x87CEEB, 0x8B4513, 0.4);
    scene.add(hemiLight);
}

function createTerrain() {
    const terrainSize = 10000;
    const terrainSegments = 100;

    // Create terrain geometry
    const terrainGeometry = new THREE.PlaneGeometry(terrainSize, terrainSize, terrainSegments, terrainSegments);
    
    // Add height variation
    const vertices = terrainGeometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
        const x = vertices.getX(i);
        const z = vertices.getZ(i);
        const y = Math.sin(x * 0.001) * 100 + 
                  Math.cos(z * 0.001) * 100 +
                  Math.sin(x * 0.002 + z * 0.002) * 50 +
                  Math.random() * 20;
        vertices.setY(i, y);
    }
    terrainGeometry.computeVertexNormals();

    // Create terrain material with texture-like appearance
    const terrainMaterial = new THREE.MeshPhongMaterial({
        color: 0x4a5d23,
        shininess: 30,
        flatShading: false
    });

    terrain = new THREE.Mesh(terrainGeometry, terrainMaterial);
    terrain.rotation.x = -Math.PI / 2;
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Add some trees/buildings
    for (let i = 0; i < 500; i++) {
        const tree = createTree();
        tree.position.set(
            (Math.random() - 0.5) * terrainSize * 0.8,
            0,
            (Math.random() - 0.5) * terrainSize * 0.8
        );
        // Get height from terrain
        const height = getTerrainHeight(tree.position.x, tree.position.z);
        tree.position.y = height;
        scene.add(tree);
    }
}

function getTerrainHeight(x, z) {
    // Simple height calculation based on terrain function
    return Math.sin(x * 0.001) * 100 + 
           Math.cos(z * 0.001) * 100 +
           Math.sin(x * 0.002 + z * 0.002) * 50;
}

function createTree() {
    const treeGroup = new THREE.Group();
    
    // Trunk
    const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.7, 8, 8);
    const trunkMaterial = new THREE.MeshPhongMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 4;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    // Foliage
    const foliageGeometry = new THREE.ConeGeometry(3, 6, 8);
    const foliageMaterial = new THREE.MeshPhongMaterial({ color: 0x228B22 });
    const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
    foliage.position.y = 10;
    foliage.castShadow = true;
    treeGroup.add(foliage);

    return treeGroup;
}

function createSkybox() {
    const skyGeometry = new THREE.SphereGeometry(20000, 32, 32);
    const skyMaterial = new THREE.MeshBasicMaterial({
        color: 0x87CEEB,
        side: THREE.BackSide,
        fog: false
    });
    skybox = new THREE.Mesh(skyGeometry, skyMaterial);
    scene.add(skybox);
}

function createClouds() {
    for (let i = 0; i < 50; i++) {
        const cloud = createCloud();
        cloud.position.set(
            (Math.random() - 0.5) * 20000,
            2000 + Math.random() * 3000,
            (Math.random() - 0.5) * 20000
        );
        scene.add(cloud);
        clouds.push(cloud);
    }
}

function createCloud() {
    const cloudGroup = new THREE.Group();
    const cloudCount = 5 + Math.floor(Math.random() * 5);
    
    for (let i = 0; i < cloudCount; i++) {
        const size = 200 + Math.random() * 300;
        const cloudGeometry = new THREE.SphereGeometry(size, 16, 16);
        const cloudMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
                transparent: true,
                opacity: 0.6,
            flatShading: true
        });
        const cloudPart = new THREE.Mesh(cloudGeometry, cloudMaterial);
        cloudPart.position.set(
            (Math.random() - 0.5) * 500,
            (Math.random() - 0.5) * 200,
            (Math.random() - 0.5) * 500
        );
        cloudGroup.add(cloudPart);
    }
    
    return cloudGroup;
}

function createAircraft(type) {
    // Remove existing aircraft
    if (aircraft) {
        scene.remove(aircraft);
    }

    const config = aircraftConfigs[type];
    if (!config) return;

    const aircraftGroup = new THREE.Group();

    switch (type) {
        case 'cessna':
            createCessna(aircraftGroup, config);
            break;
        case 'fighter':
            createFighter(aircraftGroup, config);
            break;
        case 'airliner':
            createAirliner(aircraftGroup, config);
            break;
        case 'helicopter':
            createHelicopter(aircraftGroup, config);
            break;
    }

    aircraftGroup.position.copy(flightData.position);
    scene.add(aircraftGroup);
    aircraft = aircraftGroup;
    gameState.aircraft = aircraftGroup;
}

function createCessna(group, config) {
    // Fuselage
    const fuselageGeometry = new THREE.CylinderGeometry(0.8, 1.2, 8, 16);
    const fuselageMaterial = new THREE.MeshPhongMaterial({ color: config.color });
    const fuselage = new THREE.Mesh(fuselageGeometry, fuselageMaterial);
    fuselage.rotation.z = Math.PI / 2;
    fuselage.castShadow = true;
    group.add(fuselage);

    // Wings
    const wingGeometry = new THREE.BoxGeometry(12, 0.3, 2);
    const wingMaterial = new THREE.MeshPhongMaterial({ color: config.color });
    const wing = new THREE.Mesh(wingGeometry, wingMaterial);
    wing.position.set(0, 0, -1);
    wing.castShadow = true;
    group.add(wing);

    // Tail
    const tailGeometry = new THREE.BoxGeometry(0.3, 3, 1.5);
    const tail = new THREE.Mesh(tailGeometry, wingMaterial);
    tail.position.set(0, 1, 3.5);
    tail.castShadow = true;
    group.add(tail);

    // Vertical stabilizer
    const vertStabGeometry = new THREE.BoxGeometry(0.3, 2, 1);
    const vertStab = new THREE.Mesh(vertStabGeometry, wingMaterial);
    vertStab.position.set(0, 2, 3.5);
    vertStab.castShadow = true;
    group.add(vertStab);

    // Propeller
    const propGeometry = new THREE.BoxGeometry(0.2, 4, 0.1);
    const propMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });
    const propeller = new THREE.Mesh(propGeometry, propMaterial);
    propeller.position.set(0, 0, -4.5);
    propeller.userData.isPropeller = true;
    group.add(propeller);
    group.userData.propeller = propeller;

    // Cockpit
    const cockpitGeometry = new THREE.SphereGeometry(0.6, 16, 16);
    const cockpitMaterial = new THREE.MeshPhongMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.3
    });
    const cockpit = new THREE.Mesh(cockpitGeometry, cockpitMaterial);
    cockpit.position.set(0, 0.5, -2);
    group.add(cockpit);
}

function createFighter(group, config) {
    // Fuselage
    const fuselageGeometry = new THREE.ConeGeometry(1, 12, 8);
    const fuselageMaterial = new THREE.MeshPhongMaterial({ color: config.color });
    const fuselage = new THREE.Mesh(fuselageGeometry, fuselageMaterial);
    fuselage.rotation.z = Math.PI / 2;
    fuselage.castShadow = true;
    group.add(fuselage);

    // Wings (delta wing)
    const wingGeometry = new THREE.ConeGeometry(6, 1, 3);
    const wingMaterial = new THREE.MeshPhongMaterial({ color: config.color });
    const wing = new THREE.Mesh(wingGeometry, wingMaterial);
    wing.rotation.x = Math.PI;
    wing.position.set(0, 0, -2);
    wing.castShadow = true;
    group.add(wing);

    // Tail fins
    const finGeometry = new THREE.BoxGeometry(0.2, 3, 2);
    const fin = new THREE.Mesh(finGeometry, wingMaterial);
    fin.position.set(0, 1.5, 4);
    fin.castShadow = true;
    group.add(fin);

    // Canopy
    const canopyGeometry = new THREE.SphereGeometry(0.8, 16, 16);
    const canopyMaterial = new THREE.MeshPhongMaterial({ 
        color: 0x000000,
        transparent: true,
        opacity: 0.3
    });
    const canopy = new THREE.Mesh(canopyGeometry, canopyMaterial);
    canopy.position.set(0, 0.3, -3);
    group.add(canopy);

    // Afterburner
    const afterburnerGeometry = new THREE.CylinderGeometry(0.5, 0.8, 2, 8);
    const afterburnerMaterial = new THREE.MeshPhongMaterial({ 
            color: 0xff4400,
            emissive: 0xff8800,
        emissiveIntensity: 0.5
    });
    const afterburner = new THREE.Mesh(afterburnerGeometry, afterburnerMaterial);
    afterburner.position.set(0, 0, 5.5);
    afterburner.userData.isAfterburner = true;
    group.add(afterburner);
    group.userData.afterburner = afterburner;
}

function createAirliner(group, config) {
    // Fuselage
    const fuselageGeometry = new THREE.CylinderGeometry(2, 2.5, 30, 16);
    const fuselageMaterial = new THREE.MeshPhongMaterial({ color: config.color });
    const fuselage = new THREE.Mesh(fuselageGeometry, fuselageMaterial);
    fuselage.rotation.z = Math.PI / 2;
    fuselage.castShadow = true;
    group.add(fuselage);

    // Wings
    const wingGeometry = new THREE.BoxGeometry(40, 0.5, 4);
    const wingMaterial = new THREE.MeshPhongMaterial({ color: config.color });
    const wing = new THREE.Mesh(wingGeometry, wingMaterial);
    wing.position.set(0, 0, -2);
    wing.castShadow = true;
    group.add(wing);

    // Tail
    const tailGeometry = new THREE.BoxGeometry(0.5, 8, 3);
    const tail = new THREE.Mesh(tailGeometry, wingMaterial);
    tail.position.set(0, 4, 13);
    tail.castShadow = true;
    group.add(tail);

    // Engines
    for (let i = 0; i < 2; i++) {
        const engineGeometry = new THREE.CylinderGeometry(1, 1.2, 4, 8);
        const engineMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });
        const engine = new THREE.Mesh(engineGeometry, engineMaterial);
        engine.position.set((i === 0 ? -8 : 8), 0, -1);
        engine.castShadow = true;
        group.add(engine);
    }
}

function createHelicopter(group, config) {
    // Main body
    const bodyGeometry = new THREE.BoxGeometry(2, 1.5, 6);
    const bodyMaterial = new THREE.MeshPhongMaterial({ color: config.color });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.castShadow = true;
    group.add(body);

    // Main rotor
    const rotorGeometry = new THREE.BoxGeometry(0.1, 12, 0.1);
    const rotorMaterial = new THREE.MeshPhongMaterial({ color: 0x666666 });
    const mainRotor = new THREE.Mesh(rotorGeometry, rotorMaterial);
    mainRotor.position.set(0, 1, 0);
    mainRotor.userData.isRotor = true;
    group.add(mainRotor);
    group.userData.mainRotor = mainRotor;

    // Tail rotor
    const tailRotorGeometry = new THREE.BoxGeometry(0.1, 2, 0.1);
    const tailRotor = new THREE.Mesh(tailRotorGeometry, rotorMaterial);
    tailRotor.position.set(0, 0.5, 3);
    tailRotor.userData.isRotor = true;
    group.add(tailRotor);
    group.userData.tailRotor = tailRotor;

    // Tail boom
    const tailGeometry = new THREE.CylinderGeometry(0.2, 0.2, 4, 8);
    const tail = new THREE.Mesh(tailGeometry, bodyMaterial);
    tail.position.set(0, 0, 4);
    tail.rotation.z = Math.PI / 2;
    group.add(tail);

    // Cockpit
    const cockpitGeometry = new THREE.SphereGeometry(0.8, 16, 16);
    const cockpitMaterial = new THREE.MeshPhongMaterial({ 
        color: 0x000000,
        transparent: true,
        opacity: 0.3
    });
    const cockpit = new THREE.Mesh(cockpitGeometry, cockpitMaterial);
    cockpit.position.set(0, 0.5, -1);
    group.add(cockpit);
}

function setupControls() {
    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        keys[e.key.toLowerCase()] = true;
        if (e.key === ' ') keys['space'] = true;
        
        // Camera cycling
        if (e.key.toLowerCase() === 'c') {
            cycleCamera();
        }
        
        // Pause
        if (e.key.toLowerCase() === 'p') {
            gameState.paused = !gameState.paused;
        }
    });

    document.addEventListener('keyup', (e) => {
        keys[e.key.toLowerCase()] = false;
        if (e.key === ' ') keys['space'] = false;
    });

    // Mouse controls
    document.addEventListener('mousemove', (e) => {
            mouse.deltaX = e.movementX || 0;
            mouse.deltaY = e.movementY || 0;
    });

    // Window resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

function cycleCamera() {
    const modes = ['cockpit', 'chase', 'external'];
    const currentIndex = modes.indexOf(gameState.cameraMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    gameState.cameraMode = modes[nextIndex];
    
    // Update select if it exists
    const cameraSelect = document.getElementById('cameraSelect');
    if (cameraSelect) {
        cameraSelect.value = gameState.cameraMode;
    }
}

function setupJoystick() {
    // Check for gamepad support
    if (!navigator.getGamepads) {
        console.log('Gamepad API not supported');
        return;
    }

    // Listen for gamepad connections
    window.addEventListener('gamepadconnected', (e) => {
        console.log('Gamepad connected:', e.gamepad.id);
        joystick = e.gamepad;
        joystickConnected = true;
        updateJoystickStatus();
    });

    window.addEventListener('gamepaddisconnected', (e) => {
        console.log('Gamepad disconnected:', e.gamepad.id);
        if (joystick && joystick.index === e.gamepad.index) {
            joystick = null;
            joystickConnected = false;
            updateJoystickStatus();
        }
    });

    // Poll for gamepads (some browsers need this)
    setInterval(() => {
        const gamepads = navigator.getGamepads();
        if (gamepads && gamepads.length > 0) {
            for (let i = 0; i < gamepads.length; i++) {
                if (gamepads[i] && gamepads[i].connected) {
                    joystick = gamepads[i];
                    joystickConnected = true;
                    updateJoystickStatus();
                    break;
                }
            }
        }
    }, 1000);
}

function updateJoystickStatus() {
    const statusElements = [];
    
    // Menu status
    const statusEl = document.getElementById('joystickStatus');
    if (statusEl) statusElements.push(statusEl);
    
    // HUD status (if different element)
    const hudStatusEl = document.querySelector('.joystick-status-hud');
    if (hudStatusEl && hudStatusEl !== statusEl) statusElements.push(hudStatusEl);
    
    statusElements.forEach(el => {
        if (joystickConnected && joystick) {
            el.textContent = `Joystick: ${joystick.id} (Connected)`;
            el.style.color = '#00ff00';
        } else {
            el.textContent = 'Joystick: Not Connected';
            el.style.color = '#ff0000';
        }
    });
}

function getJoystickInput() {
    if (!joystickConnected || !joystick) return null;

    const gamepads = navigator.getGamepads();
    if (!gamepads || !gamepads[joystick.index]) return null;

    const pad = gamepads[joystick.index];
    
    // Detect AV8R-01 or standard joystick mapping
    // AV8R-01 typically has: axes[0]=roll, axes[1]=pitch, axes[2]=throttle, axes[3]=yaw
    // Standard gamepad: axes[0]=left stick X, axes[1]=left stick Y, axes[2]=right stick X, axes[3]=right stick Y
    
    let input = {
        roll: 0,
        pitch: 0,
        yaw: 0,
        throttle: 0
    };

    // Check if it's AV8R-01 (has "AV8R" in the name)
    const isAV8R = joystick.id.toLowerCase().includes('av8r');
    
    if (isAV8R && pad.axes.length >= 4) {
        // AV8R-01 mapping
        // Axis 0: Roll (-1 left, 1 right)
        // Axis 1: Pitch (-1 up, 1 down)
        // Axis 2: Throttle (-1 min, 1 max) - needs conversion
        // Axis 3: Yaw (-1 left, 1 right)
        input.roll = pad.axes[0] || 0;
        input.pitch = -(pad.axes[1] || 0); // Invert pitch for natural control
        if (pad.axes[2] !== undefined) {
            // Convert throttle from -1 to 1 range to throttle change rate
            // If throttle is at max (1), we want to increase, if at min (-1), decrease
            const throttlePosition = (pad.axes[2] + 1) / 2; // Convert to 0-1
            const targetThrottle = throttlePosition;
            // Return difference to smoothly adjust
            input.throttle = (targetThrottle - flightData.throttle) * 5; // Scale for responsiveness
        } else {
            input.throttle = 0;
        }
        input.yaw = pad.axes[3] || 0;
    } else if (pad.axes.length >= 4) {
        // Standard gamepad mapping
        input.roll = pad.axes[0] || 0;
        input.pitch = -(pad.axes[1] || 0); // Invert pitch
        input.yaw = pad.axes[2] || 0;
        // Use triggers or buttons for throttle
        if (pad.buttons.length >= 7) {
            const throttleUp = pad.buttons[6]?.value || 0;
            const throttleDown = pad.buttons[7]?.value || 0;
            input.throttle = (throttleUp - throttleDown) * 2;
        } else {
            // Use right stick Y for throttle if available
            if (pad.axes.length >= 4) {
                input.throttle = -pad.axes[3] * 2; // Use axis 3 for throttle
            }
        }
    }

    // Buttons
    if (pad.buttons.length > 0) {
        // Button 0: Fire/Select
        // Button 1: Brake
        // Button 2: Landing gear
        // etc.
    }

    return input;
}

function updateFlightPhysics(deltaTime) {
    if (!aircraft) return;

    const config = aircraftConfigs[gameState.aircraftType];
    if (!config) return;

    // Get input from keyboard or joystick
    let input = getJoystickInput();
    
    if (!input) {
        // Keyboard fallback
        input = {
            throttle: 0,
            pitch: keys['arrowup'] || keys['i'] ? -0.5 : (keys['arrowdown'] || keys['k'] ? 0.5 : 0),
            roll: keys['arrowleft'] || keys['j'] ? -0.5 : (keys['arrowright'] || keys['l'] ? 0.5 : 0),
            yaw: keys['q'] ? -0.3 : (keys['e'] ? 0.3 : 0)
        };
        
        // Throttle control - W increases, S decreases
        if (keys['w']) {
            input.throttle = 1.0; // Increase throttle
        } else if (keys['s']) {
            input.throttle = -0.5; // Decrease throttle
        }
        
        // Fine throttle control
        if (keys['='] || keys['+']) {
            input.throttle = 0.1; // Small increase
        } else if (keys['-'] || keys['_']) {
            input.throttle = -0.1; // Small decrease
        }
    }

    // Update throttle
    if (input.throttle !== 0) {
        flightData.throttle = Math.max(0.0, Math.min(1.0, flightData.throttle + input.throttle * deltaTime * 2));
    }

    // Update control surfaces
    flightData.pitch = input.pitch;
    flightData.roll = input.roll;
    flightData.yaw = input.yaw;

    // Calculate forces
    const gravity = 9.81;
    const airDensity = 1.225; // kg/m³ at sea level
    const altitudeFactor = Math.max(0.1, 1 - flightData.altitude / 10000);
    
    // Thrust
    const thrust = config.maxThrust * flightData.throttle;
    
    // Drag
    const drag = 0.5 * airDensity * altitudeFactor * flightData.airspeed * flightData.airspeed * 
                 config.dragCoefficient * 10; // Simplified drag calculation
    
    // Lift
    const lift = 0.5 * airDensity * altitudeFactor * flightData.airspeed * flightData.airspeed * 
                 config.liftCoefficient * 20 * (1 + flightData.angleOfAttack * 0.1);
    
    // Update velocity
    const forward = new THREE.Vector3(0, 0, -1);
    forward.applyEuler(flightData.rotation);
    
    const thrustVector = forward.clone().multiplyScalar(thrust * deltaTime);
    const dragVector = flightData.velocity.clone().normalize().multiplyScalar(-drag * deltaTime);
    const liftVector = new THREE.Vector3(0, 1, 0).multiplyScalar(lift * deltaTime);
    const gravityVector = new THREE.Vector3(0, -gravity, 0).multiplyScalar(deltaTime);
    
    flightData.velocity.add(thrustVector);
    flightData.velocity.add(dragVector);
    flightData.velocity.add(liftVector);
    flightData.velocity.add(gravityVector);
    
    // Limit velocity
    const maxVel = config.maxSpeed * 0.514; // Convert knots to m/s
    if (flightData.velocity.length() > maxVel) {
        flightData.velocity.normalize().multiplyScalar(maxVel);
    }
    
    // Update rotation
    const rollRate = config.rollRate;
    const pitchRate = config.pitchRate;
    const yawRate = config.yawRate;
    
    flightData.angularVelocity.x = flightData.pitch * pitchRate;
    flightData.angularVelocity.z = flightData.roll * rollRate;
    flightData.angularVelocity.y = flightData.yaw * yawRate;
    
    // Apply rotation
    flightData.rotation.x += flightData.angularVelocity.x * deltaTime;
    flightData.rotation.z += flightData.angularVelocity.z * deltaTime;
    flightData.rotation.y += flightData.angularVelocity.y * deltaTime;
    
    // Limit pitch
    flightData.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, flightData.rotation.x));
    
    // Update position
    flightData.position.add(flightData.velocity.clone().multiplyScalar(deltaTime));
    
    // Ground collision
    const terrainHeight = getTerrainHeight(flightData.position.x, flightData.position.z);
    if (flightData.position.y < terrainHeight + 5) {
        flightData.position.y = terrainHeight + 5;
        flightData.velocity.y = Math.max(0, flightData.velocity.y);
    }
    
    // Update flight data
    flightData.airspeed = flightData.velocity.length() * 1.944; // Convert m/s to knots
    flightData.altitude = flightData.position.y * 3.28084; // Convert m to feet
    flightData.heading = (flightData.rotation.y * 180 / Math.PI + 360) % 360;
    flightData.verticalSpeed = flightData.velocity.y * 196.85; // Convert m/s to fpm
    flightData.bankAngle = flightData.rotation.z * 180 / Math.PI;
    flightData.angleOfAttack = flightData.rotation.x * 180 / Math.PI;
    
    // Engine RPM (simplified)
    flightData.engineRPM = flightData.throttle * 2500;
    flightData.enginePower = flightData.throttle * 100;
    
    // Update aircraft model
    aircraft.position.copy(flightData.position);
    aircraft.rotation.copy(flightData.rotation);
    
    // Animate propellers/rotors
    if (aircraft.userData.propeller) {
        aircraft.userData.propeller.rotation.z += flightData.engineRPM * deltaTime * 0.1;
    }
    if (aircraft.userData.mainRotor) {
        aircraft.userData.mainRotor.rotation.y += flightData.engineRPM * deltaTime * 0.1;
    }
    if (aircraft.userData.tailRotor) {
        aircraft.userData.tailRotor.rotation.x += flightData.engineRPM * deltaTime * 0.2;
    }
    
    // Update afterburner
    if (aircraft.userData.afterburner) {
        const afterburnerIntensity = flightData.throttle > 0.8 ? (flightData.throttle - 0.8) * 5 : 0;
        aircraft.userData.afterburner.material.emissiveIntensity = afterburnerIntensity;
    }
    
    // Update camera
    updateCamera();
}

function updateCamera() {
    if (!aircraft) return;

    switch (gameState.cameraMode) {
        case 'cockpit':
            const cockpitOffset = new THREE.Vector3(0, 0.5, -1);
            cockpitOffset.applyEuler(aircraft.rotation);
            camera.position.copy(aircraft.position).add(cockpitOffset);
            camera.rotation.copy(aircraft.rotation);
            break;
            
        case 'external':
            const externalOffset = new THREE.Vector3(10, 5, 10);
            externalOffset.applyEuler(aircraft.rotation);
            camera.position.copy(aircraft.position).add(externalOffset);
            camera.lookAt(aircraft.position);
            break;
            
        case 'chase':
            const chaseOffset = new THREE.Vector3(0, 2, 8);
            chaseOffset.applyEuler(aircraft.rotation);
            camera.position.copy(aircraft.position).add(chaseOffset);
            camera.lookAt(aircraft.position);
            break;
    }
}

function setupUI() {
    // Menu buttons
    document.getElementById('startButton').addEventListener('click', () => {
        startFlight();
    });

    document.getElementById('aircraftSelect').addEventListener('change', (e) => {
        gameState.aircraftType = e.target.value;
        if (aircraft) {
            createAircraft(gameState.aircraftType);
            updateAircraftName();
        }
    });

    document.getElementById('cameraSelect').addEventListener('change', (e) => {
        gameState.cameraMode = e.target.value;
    });

    document.getElementById('controlsButton').addEventListener('click', () => {
        document.getElementById('mainMenu').style.display = 'none';
        document.getElementById('controlsScreen').style.display = 'block';
    });

    document.getElementById('backToMenuButton').addEventListener('click', () => {
        document.getElementById('controlsScreen').style.display = 'none';
        document.getElementById('mainMenu').style.display = 'block';
    });
}

function startFlight() {
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'block';
    
    // Reset flight data
    flightData.position.set(0, 1000, 0);
    flightData.velocity.set(0, 0, 0);
    flightData.rotation.set(0, 0, 0);
    flightData.throttle = 0.0;
    
    // Create aircraft if not exists
    if (!aircraft) {
        createAircraft(gameState.aircraftType);
    }
    
    if (aircraft) {
        aircraft.position.copy(flightData.position);
        aircraft.rotation.copy(flightData.rotation);
    }
    
    updateUI();
    updateAircraftName();
}

function updateUI() {
    // Update flight instruments
    const airspeedEl = document.getElementById('airspeed');
    const altitudeEl = document.getElementById('altitude');
    const headingEl = document.getElementById('heading');
    const verticalSpeedEl = document.getElementById('verticalSpeed');
    const throttleEl = document.getElementById('throttle');
    const rpmEl = document.getElementById('rpm');
    
    if (airspeedEl) airspeedEl.textContent = Math.round(flightData.airspeed);
    if (altitudeEl) altitudeEl.textContent = Math.round(flightData.altitude);
    if (headingEl) headingEl.textContent = String(Math.round(flightData.heading)).padStart(3, '0');
    if (verticalSpeedEl) verticalSpeedEl.textContent = Math.round(flightData.verticalSpeed);
    if (throttleEl) throttleEl.textContent = Math.round(flightData.throttle * 100);
    if (rpmEl) rpmEl.textContent = Math.round(flightData.engineRPM);
    
    // Update throttle bar
    const throttleBar = document.getElementById('throttleBar');
    if (throttleBar) {
        throttleBar.style.height = (flightData.throttle * 100) + '%';
    }
    
    // Update artificial horizon
    updateArtificialHorizon();
    
    // Update compass
    updateCompass();
    
    // Update joystick status
    updateJoystickStatus();
    
    // Update aircraft name
    updateAircraftName();
}

function updateArtificialHorizon() {
    const horizon = document.getElementById('artificialHorizon');
    if (!horizon) return;
    
    const pitch = flightData.rotation.x * 180 / Math.PI;
    const roll = flightData.rotation.z * 180 / Math.PI;
    
    // Rotate horizon line based on roll
    const horizonLine = horizon.querySelector('.horizon-line');
    if (horizonLine) {
        horizonLine.style.transform = `translateY(-50%) rotate(${roll}deg)`;
    }
    
    // Move horizon line based on pitch
    const horizonOffset = (pitch / 90) * 100; // Convert pitch to percentage
    if (horizonLine) {
        horizonLine.style.top = (50 + horizonOffset) + '%';
    }
}

function updateCompass() {
    const compass = document.getElementById('compass');
    if (!compass) return;
    
    const compassNeedle = compass.querySelector('.compass-needle');
    if (compassNeedle) {
        compassNeedle.style.transform = `translate(-50%, -50%) rotate(${flightData.heading}deg)`;
    }
}

function updateAircraftName() {
    const aircraftNameEl = document.getElementById('aircraftName');
    if (aircraftNameEl) {
        const config = aircraftConfigs[gameState.aircraftType];
        if (config) {
            aircraftNameEl.textContent = config.name;
        }
    }
}

function animate() {
    requestAnimationFrame(animate);

    if (gameState.paused) return;

    const deltaTime = 0.016; // Approximate 60fps

    // Update flight physics
    updateFlightPhysics(deltaTime);

    // Rotate clouds
    clouds.forEach(cloud => {
        cloud.rotation.y += 0.0001;
    });

    // Update UI
    updateUI();

    // Render
        renderer.render(scene, camera);
}

// Initialize when page loads
window.addEventListener('DOMContentLoaded', () => {
    // Simulate loading
    let progress = 0;
    const loadingInterval = setInterval(() => {
        progress += 2;
        document.getElementById('loadingProgress').style.width = progress + '%';
        if (progress >= 100) {
            clearInterval(loadingInterval);
            init();
        }
    }, 30);
});
