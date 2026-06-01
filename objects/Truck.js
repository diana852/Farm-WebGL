class Truck {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.loadGroup = new THREE.Group();
        this.loadedBales = []; // Kamyona yüklenmiş balyaları saklayan dizi.

        this.speed = 0.08; // Kamyonun ileri ve geri hareket hızıdır.
        this.rotationSpeed = 0.035; // Kamyonun A ve D tuşlarıyla dönüş hızıdır.
        this.isLocked = false; // Kamyon park edildikten sonra hareketin kilitlenip kilitlenmediğini tutar.

        this.createModel(); // Kamyonun 3B modeli oluşturulur.

        // Yük grubu kamyonun içine eklenir; böylece balyalar kamyonla birlikte hareket eder.
        this.group.add(this.loadGroup);

        // Kamyonun başlangıç konumu ve yönü ayarlanır.
        this.group.position.set(0, 0, 0);
        this.group.rotation.y = 0;

        this.scene.add(this.group);
    }

    // Kamyonun gövde, kabin, kasa ve tekerlek parçalarını oluşturur.
    createModel() {
        // Kamyon gövdesi için araç dokulu materyal oluşturulur.
        const bodyMaterial = new THREE.MeshStandardMaterial({
            map: TextureFactory.createTruckTexture(),
            roughness: 0.45,
            metalness: 0.25
        });

        // Kabin için benzer araç/metal dokulu materyal oluşturulur.
        const cabinMaterial = new THREE.MeshStandardMaterial({
            map: TextureFactory.createTruckTexture(),
            roughness: 0.4,
            metalness: 0.3
        });

        // Tekerlekler için siyah materyal oluşturulur.
        const blackMaterial = new THREE.MeshStandardMaterial({
            color: 0x111111,
            roughness: 0.7
        });

        // Cam kısmı için açık mavi, hafif parlak materyal oluşturulur.
        const windowMaterial = new THREE.MeshStandardMaterial({
            color: 0x8ecae6,
            roughness: 0.15,
            metalness: 0.1
        });

        // Kamyon kasası için metal dokulu materyal oluşturulur.
        const bedMaterial = new THREE.MeshStandardMaterial({
            map: TextureFactory.createMetalTexture(),
            roughness: 0.5,
            metalness: 0.4
        });

        // Kamyonun ana gövdesi dikdörtgen prizma olarak oluşturulur.
        const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.8, 2), bodyMaterial);
        body.position.set(0, 0.7, 0);
        this.group.add(body);

        // Kabin kutu geometri ile oluşturulur.
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.7), cabinMaterial);
        cabin.position.set(1.45, 1.35, 0);
        this.group.add(cabin);

        // Ön cam ince bir kutu olarak oluşturulur.
        const window1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.45, 1.1), windowMaterial);
        window1.position.set(2.02, 1.45, 0);
        this.group.add(window1);

        const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.15, 1.8), bedMaterial);
        bedBase.position.set(-0.9, 1.18, 0);
        this.group.add(bedBase);

        // Kasadaki yan korkuluklar oluşturulur.
        const side1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.12), bedMaterial);
        side1.position.set(-0.9, 1.45, 0.9);
        this.group.add(side1);

        const side2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.12), bedMaterial);
        side2.position.set(-0.9, 1.45, -0.9);
        this.group.add(side2);

        // Kasanın arka kapağı oluşturulur.
        const backSide = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 1.8), bedMaterial);
        backSide.position.set(-2.0, 1.45, 0);
        this.group.add(backSide);

        // Tekerlek geometrisi silindir olarak oluşturulur.
        const wheelGeometry = new THREE.CylinderGeometry(0.34, 0.34, 0.35, 32);

        // Dört tekerleğin kamyon üzerindeki konumları tanımlanır.
        const wheelPositions = [
            [-1.35, 0.3, 1.05],
            [1.35, 0.3, 1.05],
            [-1.35, 0.3, -1.05],
            [1.35, 0.3, -1.05]
        ];

        wheelPositions.forEach(pos => {
            const wheel = new THREE.Mesh(wheelGeometry, blackMaterial);
            wheel.rotation.x = Math.PI / 2;
            wheel.position.set(pos[0], pos[1], pos[2]);
            this.group.add(wheel);
        });
    }

    // UI sliderından gelen değere göre kamyonun dönüş hızını günceller.
    setSpeed(value) {
        this.rotationSpeed = Number(value);
    }

    // Park görevi tamamlandıktan sonra kamyon hareketini kilitler.
    lockMovement() {
        this.isLocked = true;
    }

    // Klavye girişlerine göre kamyon hareketini günceller.
    updateMovement(inputManager, collisionSystem) {
        if (this.isLocked) return;

        const oldPosition = this.group.position.clone();
        const oldRotation = this.group.rotation.y;

        if (inputManager.isKeyPressed("a")) {
            this.group.rotation.y += this.rotationSpeed;
        }

        if (inputManager.isKeyPressed("d")) {
            this.group.rotation.y -= this.rotationSpeed;
        }

        const forwardX = Math.cos(this.group.rotation.y);
        const forwardZ = -Math.sin(this.group.rotation.y);

        if (inputManager.isKeyPressed("w")) {
            this.group.position.x += forwardX * this.speed;
            this.group.position.z += forwardZ * this.speed;
        }

        if (inputManager.isKeyPressed("s")) {
            this.group.position.x -= forwardX * this.speed;
            this.group.position.z -= forwardZ * this.speed;
        }

        // Kamyonun sahne dışına çıkmasını engellemek için konumu sınırlandırılır.
        this.group.position.x = THREE.MathUtils.clamp(this.group.position.x, -19, 19);
        this.group.position.z = THREE.MathUtils.clamp(this.group.position.z, -19, 19);

        if (collisionSystem.isTruckColliding()) {
            this.group.position.copy(oldPosition);
            this.group.rotation.y = oldRotation;
        }
    }

    // Seçili saman balyasını kamyon kasasına yükler.
    loadBale(bale) {
        bale.userData.edges.visible = false;
        bale.userData.isLoaded = true;

        this.scene.remove(bale);
        this.loadGroup.add(bale);

        this.loadedBales.push(bale);
        this.sortAndStackLoadedBales();
    }

    // Kamyondaki balyaları boyuta göre sıralar ve üst üste dizer.
    sortAndStackLoadedBales() {
        this.loadedBales.sort((a, b) => b.userData.sizeValue - a.userData.sizeValue); // Büyük balyalar alta gelecek şekilde balyalar sıralanır.

        let currentY = 1.35;

        for (let i = 0; i < this.loadedBales.length; i++) {
            const bale = this.loadedBales[i];
            const height = 0.7 * bale.scale.y;

            bale.position.x = -0.9;
            bale.position.z = 0;
            bale.position.y = currentY + height / 2;
            bale.rotation.set(0, 0, 0);

            currentY += height;
        }
    }

    // Görev tamamlandığında kamyon kasasındaki tüm balyaları temizler.
    clearLoadedBales() {
        this.loadedBales.forEach(bale => {
            this.loadGroup.remove(bale);
        });

        this.loadedBales = [];
    }
}