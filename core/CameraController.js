// Kameranın mouse ile kontrol edilmesini sağlayan sınıf.
class CameraController {
    constructor(camera, renderer) {
        this.camera = camera;
        this.renderer = renderer;

        this.target = new THREE.Vector3(0, 0.5, 0); // Kameranın bakacağı hedef nokta belirlenir.
        this.distance = 17; // Kameranın hedef noktaya olan uzaklığı.

        // Kameranın yatay ve dikey açı değerleri.
        this.theta = 45;
        this.phi = 55;

        // Sol ve sağ mouse tuşlarının basılı olup olmadığını tutar.
        this.isLeftMouseDown = false;
        this.isRightMouseDown = false;

        this.previousMouseX = 0;
        this.previousMouseY = 0;

        this.canRotate = true;

        this.addEvents();
        this.updateCameraPosition();
    }

    addEvents() {
        this.renderer.domElement.addEventListener("mousedown", (e) => {
            // Mouse hareket farkını hesaplamak için başlangıç konumu kaydedilir.
            this.previousMouseX = e.clientX;
            this.previousMouseY = e.clientY;

            // Sol mouse tuşu basılıysa ve kamera dönebiliyorsa döndürme modu başlar.
            if (e.button === 0 && this.canRotate) {
                this.isLeftMouseDown = true;
            }

            // Sağ mouse tuşu basılıysa kamera taşıma modu başlar.
            if (e.button === 2) {
                this.isRightMouseDown = true;
            }
        });

        // Mouse bırakılınca kamera döndürme ve taşıma işlemleri durdurulur.
        this.renderer.domElement.addEventListener("mouseup", () => {
            this.isLeftMouseDown = false;
            this.isRightMouseDown = false;
        });

        // Mouse'un önceki konuma göre ne kadar hareket ettiği hesaplanır.
        this.renderer.domElement.addEventListener("mousemove", (e) => {
            const deltaX = e.clientX - this.previousMouseX;
            const deltaY = e.clientY - this.previousMouseY;

            // Yeni mouse konumu bir sonraki hareket için saklanır.
            this.previousMouseX = e.clientX;
            this.previousMouseY = e.clientY;

            // Mouse hareketine göre yatay ve dikey kamera açıları güncellenir.
            if (this.isLeftMouseDown) {
                this.theta -= deltaX * 0.4;
                this.phi -= deltaY * 0.4;

                // Kameranın çok yukarıdan veya çok aşağıdan bakmasını engellemek için dikey açı sınırlandırılır.
                this.phi = Math.max(10, Math.min(85, this.phi));
                this.updateCameraPosition(); // Yeni açılara göre kamera konumu güncellenir.
            }

            if (this.isRightMouseDown) {
                const panSpeed = 0.025; // Kamera taşıma hızını belirler.

                this.target.x -= deltaX * panSpeed;
                this.target.z -= deltaY * panSpeed;

                this.updateCameraPosition();
            }
        });

        // Mouse tekerleği hareket ettiğinde yakınlaşma veya uzaklaşma yapılır.
        this.renderer.domElement.addEventListener("wheel", (e) => {
            this.distance += e.deltaY * 0.01;
            this.distance = Math.max(4, Math.min(40, this.distance));
            this.updateCameraPosition();
        });

        // Sağ tıkla tarayıcı menüsünün açılması engellenir.
        this.renderer.domElement.addEventListener("contextmenu", (e) => {
            e.preventDefault();
        });
    }

    setCanRotate(value) {
        this.canRotate = value;

        if (!value) {
            this.isLeftMouseDown = false;
        }
    }

    // Kamera konumunu açı, mesafe ve hedef noktaya göre yeniden hesaplar.
    updateCameraPosition() {
        const thetaRad = THREE.MathUtils.degToRad(this.theta);
        const phiRad = THREE.MathUtils.degToRad(this.phi);

        const x = this.target.x + this.distance * Math.sin(phiRad) * Math.sin(thetaRad);
        const y = this.target.y + this.distance * Math.cos(phiRad);
        const z = this.target.z + this.distance * Math.sin(phiRad) * Math.cos(thetaRad);

        this.camera.position.set(x, y, z);
        this.camera.lookAt(this.target);
    }
}