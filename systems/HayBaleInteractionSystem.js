// Saman balyası seçme, taşıma, boyutlandırma ve yükleme işlemlerini yöneten sınıf.
class HayBaleInteractionSystem {
    constructor(scene, camera, renderer, hayBales, truck, uiManager, cameraController) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.hayBales = hayBales;
        this.truck = truck;
        this.uiManager = uiManager;
        this.cameraController = cameraController;

        this.selectedBale = null;
        this.hoveredBale = null;

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        this.dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -2.2);
        this.dragPoint = new THREE.Vector3();

        this.addEvents();
    }

    // Mouse hareketi ve tıklama olaylarını tanımlar.
    addEvents() {
        this.renderer.domElement.addEventListener("mousemove", (e) => { // Mouse hareket ettikçe hover ve taşıma kontrolleri yapılır.
            this.updateMousePosition(e);
            this.handleBaleHover();

            // Eğer balya seçiliyse mouse ile hareket ettirilir.
            if (this.selectedBale) {
                this.moveSelectedBaleWithMouse();
            }
        });

        // Mouse tıklaması balya seçme, bırakma veya kamyona yükleme için kullanılır.
        this.renderer.domElement.addEventListener("click", (e) => {
            this.updateMousePosition(e);
            this.handleClick();
        });
    }

    updateMousePosition(e) {
        const rect = this.renderer.domElement.getBoundingClientRect();

        this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    getIntersectedBale() {
        this.raycaster.setFromCamera(this.mouse, this.camera);

        const baleMeshes = this.hayBales
            .filter(bale => !bale.userData.isLoaded) // Kamyona yüklenmiş balyalar seçilebilir listeden çıkarılır.
            .map(bale => bale.userData.mesh);

        const intersects = this.raycaster.intersectObjects(baleMeshes, false);

        if (intersects.length > 0) {
            const mesh = intersects[0].object;

            for (let i = 0; i < this.hayBales.length; i++) {
                if (this.hayBales[i].userData.mesh === mesh) {
                    return this.hayBales[i];
                }
            }
        }

        return null;
    }

    // Mouse'un kamyon üzerinde olup olmadığını kontrol eder.
    getIntersectedTruck() {
        this.raycaster.setFromCamera(this.mouse, this.camera);

        const truckMeshes = [];

        this.truck.group.traverse(child => {
            if (child.isMesh) {
                truckMeshes.push(child);
            }
        });

        const intersects = this.raycaster.intersectObjects(truckMeshes, false);
        return intersects.length > 0;
    }

    // Mouse balya üzerine gelince kenarlık görünür hale getirilir.
    handleBaleHover() {
        const intersectedBale = this.getIntersectedBale();

        if (this.hoveredBale && this.hoveredBale !== this.selectedBale) {
            this.hoveredBale.userData.edges.visible = false;
        }

        this.hoveredBale = intersectedBale;

        if (this.hoveredBale) {
            this.hoveredBale.userData.edges.visible = true;
        }
    }

    // Tıklama durumuna göre balya seçme, bırakma veya kamyona yükleme yapılır.
    handleClick() {
        if (this.selectedBale && this.getIntersectedTruck()) { // Seçili balya varken kamyona tıklanırsa balya kamyona yüklenir.
            this.loadSelectedBaleToTruck();
            return;
        }

        const clickedBale = this.getIntersectedBale();

        if (!clickedBale) return;

        if (this.selectedBale === clickedBale) {
            this.dropSelectedBale();
        } else {
            this.selectBale(clickedBale);
        }
    }

    selectBale(bale) {
        if (this.selectedBale && this.selectedBale.userData.edges) {
            this.selectedBale.userData.edges.visible = false;
        }

        this.selectedBale = bale;
        this.selectedBale.userData.edges.visible = true;
        this.selectedBale.position.y = 2.2;

        this.cameraController.setCanRotate(false); // Balya taşırken kamera dönmesin diye kamera rotasyonu kapatılır.
        this.uiManager.showBaleInfo(this.selectedBale); // Seçili balya bilgisi UI panelinde gösterilir.
    }

    // Seçili balyayı yere bırakır.
    dropSelectedBale() {
        if (!this.selectedBale) return;

        this.selectedBale.position.y = 0;
        this.selectedBale.userData.edges.visible = false;

        this.selectedBale = null;

        this.cameraController.setCanRotate(true);
        this.uiManager.hideBaleInfo();
    }

    // Seçili balyayı kamyon kasasına yükler.
    loadSelectedBaleToTruck() {
        if (!this.selectedBale) return;

        this.truck.loadBale(this.selectedBale);

        this.selectedBale = null;

        this.cameraController.setCanRotate(true);
        this.uiManager.hideBaleInfo();
    }

    // Seçili balyayı mouse konumuna göre havada taşır.
    moveSelectedBaleWithMouse() {
        this.raycaster.setFromCamera(this.mouse, this.camera);

        if (this.raycaster.ray.intersectPlane(this.dragPlane, this.dragPoint)) {
            this.selectedBale.position.x = this.dragPoint.x;
            this.selectedBale.position.z = this.dragPoint.z;
            this.selectedBale.position.y = 2.2;
        }
    }

    // Balyanın boyutunu UI slider değerine göre değiştirir.
    setSelectedBaleSize(value) {
        if (!this.selectedBale) return;

        value = Number(value);

        if (value === 0) {
            this.selectedBale.scale.set(0.5, 0.5, 0.5); // Küçük balya ölçeği.
            this.selectedBale.userData.sizeName = "Küçük";
            this.selectedBale.userData.sizeValue = 0;
        } else if (value === 1) {
            this.selectedBale.scale.set(1, 1, 1); // Orta balya ölçeği.
            this.selectedBale.userData.sizeName = "Orta";
            this.selectedBale.userData.sizeValue = 1;
        } else {
            this.selectedBale.scale.set(2, 2, 2); // Büyük balya ölçeği.
            this.selectedBale.userData.sizeName = "Büyük";
            this.selectedBale.userData.sizeValue = 2;
        }

        this.uiManager.updateBaleSizeText(this.selectedBale.userData.sizeName); // Seçili balyanın boyut yazısı UI üzerinde güncellenir.
    }

    getSelectedBale() {
        return this.selectedBale;
    }
}