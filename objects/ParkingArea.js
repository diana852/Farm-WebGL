class ParkingArea {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.active = false;

        // Park alanı oluşturulur ve sahnedeki konumu belirlenir.
        this.createArea();

        this.group.position.set(14, 0.04, 10);
        this.group.visible = false; // Oyun başında park alanı görünmez olur.
        this.group.scale.set(0.01, 0.01, 0.01);

        this.scene.add(this.group);
    }

    // Park alanının dikdörtgen zeminini, sınırını ve yazısını oluşturur.
    createArea() {
        const areaGeometry = new THREE.PlaneGeometry(4.5, 3.2);

        const areaMaterial = new THREE.MeshBasicMaterial({
            color: 0x9b0000,
            transparent: true,
            opacity: 0.28,
            side: THREE.DoubleSide
        });

        const area = new THREE.Mesh(areaGeometry, areaMaterial);
        area.rotation.x = -Math.PI / 2;
        this.group.add(area);

        const border = new THREE.LineSegments(
            new THREE.EdgesGeometry(areaGeometry),
            new THREE.LineBasicMaterial({ color: 0xff0000 })
        );

        border.rotation.x = -Math.PI / 2;
        border.position.y = 0.03;
        this.group.add(border);

        const label = this.createLabel("PARK");
        label.position.set(0, 1.2, 0);
        this.group.add(label);
    }

    // Park alanı için yazılı etiket oluşturur.
    createLabel(text) {
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 128;

        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.fillRect(0, 0, 256, 128);

        ctx.fillStyle = "black";
        ctx.font = "bold 48px Arial";
        ctx.textAlign = "center";
        ctx.fillText(text, 128, 78);

        const texture = new THREE.CanvasTexture(canvas);

        const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true
        });

        const mesh = new THREE.Mesh(
            new THREE.PlaneGeometry(2, 1),
            material
        );

        return mesh;
    }

    // Park görevini başlatır ve park alanını görünür hale getirir.
    activate() {
        this.active = true;
        this.group.visible = true;
        this.group.scale.set(0.01, 0.01, 0.01);

        let scaleValue = 0.01;

        const pop = () => {
            scaleValue += 0.08;

            if (scaleValue >= 1) {
                this.group.scale.set(1, 1, 1);
                return;
            }

            this.group.scale.set(scaleValue, scaleValue, scaleValue);
            requestAnimationFrame(pop);
        };

        pop();
    }

    // Park görevi tamamlandığında alanı devre dışı bırakır.
    deactivate() {
        this.active = false;
        this.group.visible = false;
    }

    // Kamyonun park alanı içinde olup olmadığını kontrol eder.
    isTruckInParkingArea(truckGroup) {
        if (!this.active) return false;

        const x = truckGroup.position.x;
        const z = truckGroup.position.z;

        return (
            x > 11.75 &&
            x < 16.25 &&
            z > 8.4 &&
            z < 11.6
        );
    }
}