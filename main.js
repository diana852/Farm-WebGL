// Three.js sahnesi, kamera ve görüntüleme sistemi.
let scene;
let camera;
let renderer;

// Kullanıcı girişleri, kamera kontrolü ve arayüz yönetimi.
let inputManager;
let cameraController;
let uiManager;

// Sahnedeki temel oyun objeleri ve sistemleri.
let lightSystem;
let environment;
let truck;
let barn;
let parkingArea;

// Etkileşim ve oyun mantığı sistemleri.
let collisionSystem;
let hayBaleInteractionSystem;
let taskSystem;
let wateringSystem;

// Sadece minik bir easter egg için
let audioSystem;

// Çarpışma kontrolü ve oyun objeleri için diziler.
let collidableObjects = [];
let hayBales = [];
let wateringAreas = [];

init();
animate();

function init() {

    // Yeni bir Three.js sahnesi oluşturulur ve gökyüzü rengi atanır.
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);

    // Perspektif kamera oluşturulur.
    camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    // WebGL render sistemi oluşturulur.
    renderer = new THREE.WebGLRenderer({
        antialias: true
    });

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    document.body.appendChild(renderer.domElement);

    inputManager = new InputManager();
    uiManager = new UIManager();

    // Ses sistemi varsa başlatılır.
    if (typeof AudioSystem !== "undefined") {
        audioSystem = new AudioSystem(inputManager);
    }

    // Güneş ve ışık sistemi oluşturulur.
    lightSystem = new LightSystem(scene);

    // Zemin, çitler, su tankı ve çevre objeleri oluşturulur.
    environment = new Environment(
        scene,
        collidableObjects
    );

    // Kamyon oluşturulur. Başlangıç konumu ve yönü ayarlanır.
    truck = new Truck(scene);
    truck.group.position.set(14, 0, 5);
    truck.group.rotation.y = Math.PI;

    // Sahneye saman balyaları eklenir.
    hayBales.push(HayBaleFactory.create(scene, collidableObjects, 11, -2.5));
    hayBales.push(HayBaleFactory.create(scene, collidableObjects, 12.5, -1));
    hayBales.push(HayBaleFactory.create(scene, collidableObjects, 11, 1));
    hayBales.push(HayBaleFactory.create(scene, collidableObjects, 13, 0.6));

    // Sulama alanı oluşturulur.
    wateringAreas.push(new WateringArea(scene, -12, 2.5, 30)); // 30ml
    wateringAreas.push(new WateringArea(scene, -8, 2.5, 50)); // 50ml
    wateringAreas.push(new WateringArea(scene, -4, 2.5, 70)); // 70ml

    // Ahır ve teslim bölgesi oluşturulur.
    barn = new Barn(scene, collidableObjects);

    // Kamyonun park edeceği alan oluşturulur.
    parkingArea = new ParkingArea(scene);

    // Kamera kontrol sistemi başlatılır.
    cameraController = new CameraController(
        camera,
        renderer
    );

    // Kameranın başlangıçta bakacağı nokta belirlenir.
    cameraController.target.set(1, 0.5, -2);

    // Kameranın başlangıç uzaklığı ve açıları ayarlanır.
    cameraController.distance = 24;
    cameraController.theta = 35;
    cameraController.phi = 55;
    cameraController.updateCameraPosition();

    // Oyun mekaniklerini yöneten sistemler oluşturulur.
    collisionSystem = new CollisionSystem(
        truck,
        collidableObjects,
        barn
    );

    hayBaleInteractionSystem =
        new HayBaleInteractionSystem(
            scene,
            camera,
            renderer,
            hayBales,
            truck,
            uiManager,
            cameraController
        );

    wateringSystem = new WateringSystem(
        scene,
        camera,
        renderer,
        environment.wateringCan,
        environment.waterFillZone,
        wateringAreas,
        uiManager,
        cameraController
    );

    collisionSystem.setSelectedBaleGetter(() => {
        return hayBaleInteractionSystem.getSelectedBale();
    });

    taskSystem = new TaskSystem(
        truck,
        barn,
        parkingArea,
        wateringAreas,
        environment,
        wateringSystem,
        uiManager
    );

    // UI ile ışık sistemi, kamyon sistemi ve balya sistemi bağlantısı kurulur.
    uiManager.connectLightSystem(lightSystem);
    uiManager.connectTruck(truck);

    uiManager.connectHayBaleInteractionSystem(
        hayBaleInteractionSystem
    );

    // Pencere boyutu değiştiğinde ekran yeniden ayarlanır.
    window.addEventListener(
        "resize",
        resizeWindow
    );
}

// Oyunun sürekli çalışan ana döngüsü, kamyon hareketleri ve ses sistemi güncellenir
function animate() {
    requestAnimationFrame(animate);

    truck.updateMovement(
        inputManager,
        collisionSystem
    );

    if (audioSystem) {
        audioSystem.update();
    }

    // Ayçiçeklerinin güneşi takip etmesi sağlanır.
    environment.updateSunflowers(
        lightSystem.sunMesh,
        lightSystem.sunAngleDegree
    );

    // Görevlerin tamamlanma durumları kontrol edilir.
    taskSystem.update();

    renderer.render(scene, camera);
}

// ekran boyutunun değiştiği durumlar için
function resizeWindow() {
    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
}