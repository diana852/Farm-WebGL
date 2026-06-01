class Environment {
    constructor(scene, collidableObjects) {
        this.scene = scene;
        this.collidableObjects = collidableObjects;

        this.sunflowers = []; // Ayçiçekleri daha sonra güneşi takip ettirileceği için dizi içinde saklanır.

        // Su tankı, sürahi ve dolum alanı referansları tanımlanır.
        this.waterTank = null;
        this.wateringCan = null;
        this.wateringCanEdges = null;
        this.waterFillZone = null;
        this.waterFillZoneBorder = null;

        this.createGround(); // Çim zemin oluşturulur.
        this.createWaterTank(); // Su tankı oluşturulur.
        this.createWateringCan(); // Sulama sürahisi oluşturulur.
        this.createWaterFillZone(); // Su doldurma alanı oluşturulur.
        this.createSunflowers(); // Güneşi takip eden ayçiçekleri oluşturulur.
        this.createRoadFences(); // Kamyon yolu için çit sistemi oluşturulur.

        this.setWateringObjectsVisible(false); // Sulama görevi başlamadan önce sulama alanları gizlenir.
    }

    // Çim texture uygulanmış geniş zemin oluşturur.
    createGround() {
        const material = new THREE.MeshStandardMaterial({
            map: TextureFactory.createGrassTexture(),
            roughness: 0.9
        });

        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(42, 42),
            material
        );

        ground.rotation.x = -Math.PI / 2;
        this.scene.add(ground);
    }

    // Metal texture uygulanmış silindirik su tankını oluşturur.
    createWaterTank() {
        const material = new THREE.MeshStandardMaterial({
            map: TextureFactory.createMetalTexture(),
            roughness: 0.45,
            metalness: 0.35
        });

        this.waterTank = new THREE.Mesh(
            new THREE.CylinderGeometry(0.9, 0.9, 2.2, 32),
            material
        );

        this.waterTank.position.set(-15, 1.1, -5);
        this.scene.add(this.waterTank);
        this.collidableObjects.push(this.waterTank);
    }

    // Silindir, torus ve ek parçalardan oluşan sulama sürahisini oluşturur.
    createWateringCan() {
        this.wateringCan = new THREE.Group();

        const material = new THREE.MeshStandardMaterial({
            color: 0x219ebc,
            roughness: 0.45,
            metalness: 0.15
        });

        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.45, 0.45, 0.75, 32),
            material
        );
        body.position.y = 0.55;
        this.wateringCan.add(body);

        const spout = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 1, 16),
            material
        );
        spout.rotation.z = Math.PI / 2.6;
        spout.position.set(0.65, 0.7, 0);
        this.wateringCan.add(spout);

        const handle = new THREE.Mesh(
            new THREE.TorusGeometry(0.35, 0.05, 12, 32, Math.PI),
            material
        );
        handle.rotation.z = Math.PI / 2;
        handle.position.set(-0.45, 0.65, 0);
        this.wateringCan.add(handle);

        const outlineBox = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 1.2, 1.2),
            new THREE.MeshBasicMaterial({
                color: 0xffff00,
                wireframe: true,
                transparent: true,
                opacity: 0.9
            })
        );

        outlineBox.position.y = 0.65;
        outlineBox.visible = false;

        this.wateringCanEdges = outlineBox;
        this.wateringCan.add(outlineBox);

        this.wateringCan.position.set(-11, 0, -3);
        this.wateringCan.userData.waterAmount = 0;
        this.wateringCan.userData.capacity = 100;
        this.wateringCan.userData.edges = this.wateringCanEdges;

        this.scene.add(this.wateringCan);
        this.collidableObjects.push(this.wateringCan);
    }

    // Su tankının önündeki dolum alanını oluşturur.
    createWaterFillZone() {
        const zoneGeometry = new THREE.PlaneGeometry(2.8, 2.2);

        const zoneMaterial = new THREE.MeshBasicMaterial({
            color: 0x00b4d8,
            transparent: true,
            opacity: 0.28,
            side: THREE.DoubleSide
        });

        this.waterFillZone = new THREE.Mesh(zoneGeometry, zoneMaterial);
        this.waterFillZone.rotation.x = -Math.PI / 2;
        this.waterFillZone.position.set(-15, 0.04, -3);
        this.scene.add(this.waterFillZone);

        this.waterFillZoneBorder = new THREE.LineSegments(
            new THREE.EdgesGeometry(zoneGeometry),
            new THREE.LineBasicMaterial({ color: 0x0077b6 })
        );

        this.waterFillZoneBorder.rotation.x = -Math.PI / 2;
        this.waterFillZoneBorder.position.set(-15, 0.05, -3);
        this.scene.add(this.waterFillZoneBorder);
    }

    // Sulama görevi başlamadan önce dolum alanını gösterir veya gizler.
    setWateringObjectsVisible(value) {
        this.waterFillZone.visible = value;
        this.waterFillZoneBorder.visible = value;
    }

    // Sulama görevi başlayınca dolum alanını aktif eder ve pop animasyonu uygular.
    activateWateringObjects() {
        this.setWateringObjectsVisible(true);
        this.popObject(this.waterFillZone);
        this.popObject(this.waterFillZoneBorder);
    }

    // Objeyi küçük ölçekten normal boyuta çıkararak pop efekti verir.
    popObject(object) {
        object.scale.set(0.01, 0.01, 0.01);

        let scaleValue = 0.01;

        const pop = () => {
            scaleValue += 0.08;

            if (scaleValue >= 1) {
                object.scale.set(1, 1, 1);
                return;
            }

            object.scale.set(scaleValue, scaleValue, scaleValue);
            requestAnimationFrame(pop);
        };

        pop();
    }

    // Sahnedeki ayçiçeklerini oluşturur.
    createSunflowers() {
        for (let i = 0; i < 6; i++) {
            const flower = new THREE.Group();

            const stem = new THREE.Mesh(
                new THREE.CylinderGeometry(0.06, 0.06, 1.2, 16),
                new THREE.MeshStandardMaterial({ color: 0x2d6a4f })
            );

            stem.position.y = 0.6;
            flower.add(stem);

            const head = new THREE.Group();

            const center = new THREE.Mesh(
                new THREE.SphereGeometry(0.22, 24, 24),
                new THREE.MeshStandardMaterial({ color: 0x6f4e37 })
            );

            head.add(center);

            for (let j = 0; j < 10; j++) {
                const petal = new THREE.Mesh(
                    new THREE.BoxGeometry(0.14, 0.38, 0.035),
                    new THREE.MeshStandardMaterial({ color: 0xffd60a })
                );

                const angle = (j / 10) * Math.PI * 2;

                petal.position.set(
                    Math.cos(angle) * 0.32,
                    Math.sin(angle) * 0.32,
                    0
                );

                petal.rotation.z = angle;
                head.add(petal);
            }

            head.position.y = 1.32;
            flower.add(head);

            flower.position.set(-5.5 + i * 1.2, 0, -3);
            flower.userData.head = head;

            this.sunflowers.push(flower);
            this.scene.add(flower);
            this.collidableObjects.push(flower);
        }
    }

    // Çitlerden oluşan yol sistemini oluşturur.
    createRoadFences() {
        const material = new THREE.MeshStandardMaterial({
            map: TextureFactory.createWoodTexture(),
            roughness: 0.8
        });

        const addFenceSegment = (x, z, length, horizontal = true) => {
            const rail1 = new THREE.Mesh(
                horizontal
                    ? new THREE.BoxGeometry(length, 0.16, 0.16)
                    : new THREE.BoxGeometry(0.16, 0.16, length),
                material
            );

            rail1.position.set(x, 0.75, z);
            this.scene.add(rail1);
            this.collidableObjects.push(rail1);

            const rail2 = rail1.clone();
            rail2.position.y = 0.35;
            this.scene.add(rail2);
            this.collidableObjects.push(rail2);

            const postCount = Math.floor(length / 2);

            for (let i = 0; i <= postCount; i++) {
                const offset = -length / 2 + i * 2;

                const post = new THREE.Mesh(
                    new THREE.BoxGeometry(0.18, 1, 0.18),
                    material
                );

                if (horizontal) {
                    post.position.set(x + offset, 0.5, z);
                } else {
                    post.position.set(x, 0.5, z + offset);
                }

                this.scene.add(post);
                this.collidableObjects.push(post);
            }
        };

        addFenceSegment(4, -15, 30, true);
        addFenceSegment(-6, -8, 15, true);

        addFenceSegment(19, -4, 22, false);
        addFenceSegment(8.8, 0, 14, false);

        addFenceSegment(14, 6.8, 10, true);
        //addFenceSegment(13, -6.5, 6, true);
    }

    // Ayçiçeklerinin güneşin konumuna göre dönmesini sağlar.
    updateSunflowers(sunMesh, sunAngleDegree) {
        const angle = THREE.MathUtils.degToRad(sunAngleDegree);
        const dayFactor = Math.max(0, Math.sin(angle));

        this.sunflowers.forEach(flower => {
            const head = flower.userData.head;
            if (!head) return;

            if (dayFactor > 0.18) {
                const worldFlowerPosition = new THREE.Vector3();
                flower.getWorldPosition(worldFlowerPosition);

                const direction = new THREE.Vector3()
                    .subVectors(sunMesh.position, worldFlowerPosition)
                    .normalize();

                const targetYRotation = Math.atan2(direction.x, direction.z);

                flower.rotation.y = THREE.MathUtils.lerp(
                    flower.rotation.y,
                    targetYRotation,
                    0.08
                );

                head.rotation.x = THREE.MathUtils.lerp(
                    head.rotation.x,
                    -0.15,
                    0.08
                );
            } else {
                head.rotation.x = THREE.MathUtils.lerp(
                    head.rotation.x,
                    1.25,
                    0.08
                );
            }
        });
    }
}