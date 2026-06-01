// Oyundaki görev sırasını ve görev tamamlanma kontrollerini yöneten sınıf.
class TaskSystem {
    constructor(
        truck,
        barn,
        parkingArea,
        wateringAreas,
        environment,
        wateringSystem,
        uiManager
    ) {
        this.truck = truck;
        this.barn = barn;
        this.parkingArea = parkingArea;
        this.wateringAreas = wateringAreas;
        this.environment = environment;
        this.wateringSystem = wateringSystem;
        this.uiManager = uiManager;

        // Görevlerin başlayıp tamamlanma durumlarını tutan değişkenler.
        this.hayTaskCompleted = false;
        this.parkingTaskStarted = false;
        this.parkingTaskCompleted = false;
        this.wateringTaskStarted = false;
        this.wateringTaskCompleted = false;
        this.gameFinished = false;
    }

    // Her karede görevlerin durumunu kontrol eder.
    update() {
        this.checkHayDeliveryTask();
        this.checkParkingTask();
        this.checkWateringTask();
    }

    // Saman teslim görevi kontrol edilir.
    checkHayDeliveryTask() {
        if (this.hayTaskCompleted) return;

        if (!this.barn.isTruckInDeliveryZone(this.truck.group)) return;

        let big = 0;
        let medium = 0;
        let small = 0;

        this.truck.loadedBales.forEach((bale) => {
            if (bale.userData.sizeName === "Büyük") big++;
            if (bale.userData.sizeName === "Orta") medium++;
            if (bale.userData.sizeName === "Küçük") small++;
        });

        if (big >= 1 && medium >= 2 && small >= 1) {
            this.hayTaskCompleted = true;

            this.truck.clearLoadedBales();
            this.barn.hideDeliveryZone();

            this.uiManager.completeHayTask();
            this.uiManager.showScreenMessage(
                "Görev tamamlandı!\nSaman balyaları teslim edildi."
            );

            setTimeout(() => {
                this.startParkingTask();
            }, 1500);
        }
    }

    // Park görevi aktive edilir.
    startParkingTask() {
        if (this.parkingTaskStarted) return;

        this.parkingTaskStarted = true;

        this.uiManager.showParkingTask();
        this.uiManager.setInfoText("Kamyonu sağ alt köşedeki park alanına götür.");

        this.parkingArea.activate();
    }

    // Park görevi kontrol edilir.
    checkParkingTask() {
        if (!this.parkingTaskStarted) return;
        if (this.parkingTaskCompleted) return;

        if (this.parkingArea.isTruckInParkingArea(this.truck.group)) {
            this.parkingTaskCompleted = true;

            this.truck.lockMovement();
            this.parkingArea.deactivate();

            this.uiManager.completeParkingTask();
            this.uiManager.showScreenMessage(
                "Görev tamamlandı!\nKamyon park edildi."
            );

            setTimeout(() => {
                this.startWateringTask();
            }, 1500);
        }
    }

    // Sulama görevi başlatılır.
    startWateringTask() {
        if (this.wateringTaskStarted) return;

        this.wateringTaskStarted = true;

        this.uiManager.showWateringTask();
        this.uiManager.setInfoText("Sürahiyi doldur ve çim alanlarını sula.");

        this.environment.activateWateringObjects();

        this.wateringAreas.forEach(area => {
            area.activate();
        });

        this.wateringSystem.activate();
    }

    // Sulama görevi kontrol edilir.
    checkWateringTask() {
        if (!this.wateringTaskStarted) return;
        if (this.wateringTaskCompleted) return;

        const allCompleted = this.wateringAreas.every(
            area => area.completed
        );

        if (allCompleted) {
            this.wateringTaskCompleted = true;
            this.gameFinished = true;

            this.uiManager.completeWateringTask();

            this.uiManager.showScreenMessage(
                "TEBRİKLER OYUN BİTTİ\nTekrar oynamak için sayfayı yenile.",
                true
            );

            this.uiManager.setInfoText("Oyun bitti.");
        }
    }
}