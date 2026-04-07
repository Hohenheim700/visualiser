document.addEventListener('DOMContentLoaded', function() {
    // Initialiser Three.js
    const container = document.getElementById('canvas-container');
    
    let scene, camera, renderer, mesh;
    let rotationSpeed = 0.03;
    let isWireframe = false;
    let currentColor = 0x0066ff;
    let currentObject = 'cube';

    // Configuration Three.js
    function initThreeJS() {
        // S'assurer que le conteneur a des dimensions
        const width = container.clientWidth;
        const height = container.clientHeight;
        
        if (width === 0 || height === 0) {
            console.warn('Container dimensions are 0, retrying...');
            setTimeout(initThreeJS, 100);
            return;
        }

        // Scene
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0f172a);
        scene.fog = new THREE.Fog(0x1e293b, 100, 1000);

        // Camera
        camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        camera.position.z = 5;

        // Renderer
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowShadowMap;
        renderer.setClearColor(0x0f172a, 1);
        container.appendChild(renderer.domElement);

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(10, 10, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        scene.add(directionalLight);

        const pointLight = new THREE.PointLight(0x0066ff, 0.8);
        pointLight.position.set(-10, 5, 10);
        scene.add(pointLight);

        // Créer l'objet initial
        createObject('cube');

        // Événements
        window.addEventListener('resize', onWindowResize);
        
        // Souris et drag
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mousedown', onMouseDown);
        document.addEventListener('mouseup', onMouseUp);
        document.addEventListener('touchmove', onTouchMove);

        // Animation
        animate();
    }

    function createObject(type) {
        // Supprimer l'objet précédent
        if (mesh) {
            scene.remove(mesh);
        }

        let geometry;
        const material = new THREE.MeshStandardMaterial({
            color: currentColor,
            metalness: 0.5,
            roughness: 0.5
        });

        switch(type) {
            case 'cube':
                geometry = new THREE.BoxGeometry(2, 2, 2, 16, 16, 16);
                break;
            case 'sphere':
                geometry = new THREE.SphereGeometry(1.5, 32, 32);
                break;
            case 'torus':
                geometry = new THREE.TorusGeometry(1.5, 0.4, 16, 100);
                break;
            case 'pyramid':
                geometry = new THREE.ConeGeometry(1.5, 3, 4);
                break;
            case 'cylinder':
                geometry = new THREE.CylinderGeometry(1, 1, 2.5, 32);
                break;
            default:
                geometry = new THREE.BoxGeometry(2, 2, 2);
        }

        mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
        currentObject = type;
    }

    function onWindowResize() {
        const width = container.clientWidth;
        const height = container.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    }

    let mouseX = 0, mouseY = 0;
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    function onMouseDown(event) {
        isDragging = true;
        previousMousePosition = { x: event.clientX, y: event.clientY };
    }

    function onMouseUp(event) {
        isDragging = false;
    }

    function onMouseMove(event) {
        if (isDragging && mesh) {
            const deltaX = event.clientX - previousMousePosition.x;
            const deltaY = event.clientY - previousMousePosition.y;
            
            // Move object based on mouse delta
            mesh.position.x += deltaX * 0.01;
            mesh.position.y -= deltaY * 0.01;
        } else {
            // Rotation when not dragging
            mouseX = (event.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
        }
        previousMousePosition = { x: event.clientX, y: event.clientY };
    }

    function onTouchMove(event) {
        if (event.touches.length > 0) {
            mouseX = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
            mouseY = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
        }
    }

    function animate() {
        requestAnimationFrame(animate);

        if (mesh) {
            // Rotation automatique
            mesh.rotation.x += rotationSpeed;
            mesh.rotation.y += rotationSpeed * 0.7;

            // Interaction souris (rotation seulement si pas en train de draguer)
            if (!isDragging) {
                mesh.rotation.y += mouseX * 0.005;
                mesh.rotation.x += mouseY * 0.005;
                
                // Légère animation flottante
                mesh.position.y = Math.sin(Date.now() * 0.0005) * 0.3;
            }
        }

        renderer.render(scene, camera);
    }

    // Événements des contrôles
    document.getElementById('object-select').addEventListener('change', function(e) {
        createObject(e.target.value);
    });

    document.getElementById('color-picker').addEventListener('change', function(e) {
        currentColor = parseInt(e.target.value.substring(1), 16);
        if (mesh) {
            mesh.material.color.setHex(currentColor);
        }
    });

    document.getElementById('speed-slider').addEventListener('input', function(e) {
        rotationSpeed = parseFloat(e.target.value) * 0.01;
        document.getElementById('speed-value').textContent = e.target.value;
    });

    document.getElementById('scale-slider').addEventListener('input', function(e) {
        const scale = parseFloat(e.target.value);
        if (mesh) {
            mesh.scale.set(scale, scale, scale);
        }
        document.getElementById('scale-value').textContent = e.target.value;
    });

    document.getElementById('reset-btn').addEventListener('click', function() {
        // Réinitialiser tous les paramètres
        document.getElementById('object-select').value = 'cube';
        document.getElementById('color-picker').value = '#0066ff';
        document.getElementById('speed-slider').value = '3';
        document.getElementById('scale-slider').value = '1';
        document.getElementById('speed-value').textContent = '3';
        document.getElementById('scale-value').textContent = '1';

        rotationSpeed = 0.03;
        currentColor = 0x0066ff;
        if (mesh) {
            mesh.scale.set(1, 1, 1);
            mesh.rotation.set(0, 0, 0);
            mesh.material.color.setHex(currentColor);
            mesh.material.wireframe = false;
        }
        isWireframe = false;
        document.getElementById('wireframe-btn').textContent = 'Wireframe';
    });

    document.getElementById('wireframe-btn').addEventListener('click', function() {
        if (mesh) {
            isWireframe = !isWireframe;
            mesh.material.wireframe = isWireframe;
            this.textContent = isWireframe ? 'Solide' : 'Wireframe';
        }
    });

    initThreeJS();
});
