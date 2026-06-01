class WateringSystem {
    // Sulama sistemi için gerekli sahne, kamera, sürahi, dolum alanı ve UI bağlantıları alınır.
    constructor(
        scene,
        camera,
        renderer,
        wateringCan,
        waterFillZone,
        wateringAreas,
        uiManager,
        cameraController
    ) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;

        this.wateringCan = wateringCan;
        this.waterFillZone = waterFillZone;
        this.wateringAreas = wateringAreas;

        this.uiManager = uiManager;
        this.cameraController = cameraController;

        this.selected = false;
        this.active = false;

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        this.dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.4);
        this.dragPoint = new THREE.Vector3();

        this.addEvents();

        // Oyun başında UI üzerindeki su miktarı güncellenir.
        this.uiManager.updateWateringCanWaterText(
            this.wateringCan.userData.waterAmount
        );
    }

    // Sulama sistemini aktif hale getirir.
    activate() {
        this.active = true;
    }

    addEvents() {
        this.renderer.domElement.addEventListener("mousemove", (e) => {
            if (!this.active) return;

            this.updateMousePosition(e);

            // Sürahi seçiliyse mouse hareketine göre taşınır.
            if (this.selected) {
                this.moveWateringCanWithMouse();
            }

            this.handleHover();
        });

        this.renderer.domElement.addEventListener("click", (e) => {
            if (!this.active) return;

            this.updateMousePosition(e);
            this.handleClick();
        });
    }

    updateMousePosition(e) {
        const rect = this.renderer.domElement.getBoundingClientRect();

        this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    getWateringCanMeshes() {
        const meshes = [];

        this.wateringCan.traverse((child) => {
            if (child.isMesh && child !== this.wateringCan.userData.edges) {
                meshes.push(child);
            }
        });

        return meshes;
    }

    isMouseOnWateringCan() {
        this.raycaster.setFromCamera(this.mouse, this.camera);

        const intersects = this.raycaster.intersectObjects(
            this.getWateringCanMeshes(),
            false
        );

        return intersects.length > 0;
    }

    handleHover() {
        const hovering = this.isMouseOnWateringCan();
        this.wateringCan.userData.edges.visible = hovering || this.selected;
    }

    handleClick() {
        if (this.isMouseOnWateringCan()) {
            if (this.selected) {
                this.dropWateringCan();
            } else {
                this.selectWateringCan();
            }
        }
    }

    selectWateringCan() {
        this.selected = true;
        this.wateringCan.position.y = 1.4;
        this.cameraController.setCanRotate(false);
    }

    dropWateringCan() {
        this.selected = false;
        this.wateringCan.position.y = 0;

        this.cameraController.setCanRotate(true);

        this.checkFillZone();
        this.checkWateringAreas();
    }

    moveWateringCanWithMouse() {
        this.raycaster.setFromCamera(this.mouse, this.camera);

        if (this.raycaster.ray.intersectPlane(this.dragPlane, this.dragPoint)) {
            this.wateringCan.position.x = this.dragPoint.x;
            this.wateringCan.position.z = this.dragPoint.z;
            this.wateringCan.position.y = 1.4;
        }
    }

    checkFillZone() {
        if (!this.waterFillZone.visible) return;

        const canX = this.wateringCan.position.x;
        const canZ = this.wateringCan.position.z;

        const zoneX = this.waterFillZone.position.x;
        const zoneZ = this.waterFillZone.position.z;

        const insideX = canX > zoneX - 1.4 && canX < zoneX + 1.4;
        const insideZ = canZ > zoneZ - 1.1 && canZ < zoneZ + 1.1;

        if (insideX && insideZ) {
            this.wateringCan.userData.waterAmount = 100;

            this.uiManager.updateWateringCanWaterText(100);

            this.uiManager.showScreenMessage(
                "Sürahi doldu!\nAlabilirsin."
            );
        }
    }

    checkWateringAreas() {
        const amount = this.wateringCan.userData.waterAmount;

        if (amount <= 0) return; // Sürahide su yoksa sulama yapılmaz.

        for (const area of this.wateringAreas) {
            if (
                area.containsPosition(
                    this.wateringCan.position.x,
                    this.wateringCan.position.z
                )
            ) {
                const usedWater = area.addWater(amount); // Sürahi bir sulama alanının içindeyse o alana su eklenir.

                this.wateringCan.userData.waterAmount -= usedWater; // Kullanılan su miktarı sürahiden düşülür.

                // Sürahide kalan su miktarı UI'da güncellenir.
                this.uiManager.updateWateringCanWaterText(
                    this.wateringCan.userData.waterAmount
                );

                if (usedWater > 0) {
                    this.uiManager.showScreenMessage(`${usedWater} ml su döküldü`);
                }

                break;
            }
        }
    }
}