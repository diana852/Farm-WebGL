class Barn {
    constructor(scene, collidableObjects) {
        this.scene = scene;
        this.collidableObjects = collidableObjects;

        this.group = new THREE.Group();
        this.deliveryZone = null;
        this.deliveryZoneBorder = null;

        this.createBarn(); // Ahır modeli oluşturulur.
        this.createDeliveryZone(); // Ahırın önündeki teslim alanı oluşturulur.
    }

    // Ahırın gövde, çatı ve kapı kısımlarını oluşturur; renkleri için materyaller oluşturulur.
    createBarn() {
        const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x8b0000 });
        const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x4b1f0e });
        const doorMaterial = new THREE.MeshStandardMaterial({ color: 0x5c3317 });

        // Ahırın ana gövdesi kutu geometridir.
        const body = new THREE.Mesh(new THREE.BoxGeometry(5, 3.5, 4), wallMaterial);
        body.position.y = 1.75;
        this.group.add(body);

        // Çatı koni geometrisidir.
        const roof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.8, 4), roofMaterial);
        roof.position.y = 4.3;
        roof.rotation.y = Math.PI / 4;
        roof.scale.z = 0.75;
        this.group.add(roof);

        // Ahır kapısı ince bir kutu geometri olarak oluşturulur.
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 0.08), doorMaterial);
        door.position.set(0, 1.1, 2.05);
        this.group.add(door);

        this.group.position.set(-10, 0, -12);

        this.scene.add(this.group);
        this.collidableObjects.push(this.group);
    }

    // Saman balyalarının teslim edileceği işaretli alanı oluşturur.
    createDeliveryZone() {
        const zoneGeometry = new THREE.PlaneGeometry(4, 3.2);
        const zoneMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.25,
            side: THREE.DoubleSide
        });

        this.deliveryZone = new THREE.Mesh(zoneGeometry, zoneMaterial);
        this.deliveryZone.rotation.x = -Math.PI / 2;
        this.deliveryZone.position.set(-4.8, 0.04, -12);
        this.scene.add(this.deliveryZone);

        this.deliveryZoneBorder = new THREE.LineSegments(
            new THREE.EdgesGeometry(zoneGeometry),
            new THREE.LineBasicMaterial({ color: 0xff0000 })
        );

        this.deliveryZoneBorder.rotation.x = -Math.PI / 2;
        this.deliveryZoneBorder.position.copy(this.deliveryZone.position);
        this.scene.add(this.deliveryZoneBorder);
    }

    // Saman görevi tamamlandığında teslim alanı gizlenir.
    hideDeliveryZone() {
        this.deliveryZone.visible = false;
        this.deliveryZoneBorder.visible = false;
    }

    // Kamyonun teslim alanı içinde olup olmadığını kontrol eder.
    isTruckInDeliveryZone(truckGroup) {
        if (!this.deliveryZone.visible) return false;

        const x = truckGroup.position.x;
        const z = truckGroup.position.z;

        return x > -6.8 && x < -2.8 && z > -13.6 && z < -10.4;
    }
}