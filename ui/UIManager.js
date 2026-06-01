class UIManager {
    constructor() {
        this.sunPositionSlider = document.getElementById("sunPosition"); // Güneş konumu sliderı.
        this.lightPowerSlider = document.getElementById("lightPower"); // Işık parlaklığı sliderı.
        this.baleSizeSlider = document.getElementById("baleSizeSlider"); // Saman balyası boyut sliderı.
        this.truckSpeedSlider = document.getElementById("truckSpeedSlider"); // Kamyon dönüş hızı sliderı.

        this.baleInfoPanel = document.getElementById("baleInfoPanel"); // Seçili saman balyası bilgi paneli.
        this.baleSizeText = document.getElementById("baleSizeText"); // Seçili balyanın boyut bilgisini gösteren yazı.

        this.wateringCanWaterText = document.getElementById("wateringCanWaterText"); // Sürahinin içindeki su miktarını gösteren yazı.

        // Görev listesinde bulunan görev yazıları.
        this.taskHay = document.getElementById("taskHay");
        this.taskParking = document.getElementById("taskParking");
        this.taskWatering = document.getElementById("taskWatering");

        this.screenMessage = document.getElementById("screenMessage"); // Oyun ekranının ortasında çıkan mesaj alanı.
        this.info = document.getElementById("info"); // Ekranın altındaki bilgi yazısı.
    }

    connectLightSystem(lightSystem) {
        // Güneş konumu sliderı değiştiğinde LightSystem içindeki güneş açısı güncellenir.
        this.sunPositionSlider.addEventListener("input", () => {
            lightSystem.setSunPosition(this.sunPositionSlider.value);
        });

        // Işık parlaklığı sliderı değiştiğinde LightSystem içindeki parlaklık değeri güncellenir.
        this.lightPowerSlider.addEventListener("input", () => {
            lightSystem.setLightPower(this.lightPowerSlider.value);
        });
    }

    // Slider değiştikçe kamyonun dönüş hızı güncellenir.
    connectTruck(truck) {
        this.truckSpeedSlider.addEventListener("input", () => {
            truck.setSpeed(this.truckSpeedSlider.value);
        });
    }

    // Slider değiştikçe seçili balyanın boyutu güncellenir.
    connectHayBaleInteractionSystem(hayBaleInteractionSystem) {
        this.baleSizeSlider.addEventListener("input", () => {
            hayBaleInteractionSystem.setSelectedBaleSize(this.baleSizeSlider.value);
        });
    }

    // Verilen görev elemanını görünür yapar.
    showTask(taskElement) {
        taskElement.classList.add("active");
    }

    // Saman görevinin tamamlandığını göstermek için yazının üstünü çizer.
    completeHayTask() {
        this.taskHay.classList.add("taskDone");
    }

    // Park görevinin tamamlandığını göstermek için yazının üstünü çizer.
    completeParkingTask() {
        this.taskParking.classList.add("taskDone");
    }

    // Sulama görevinin tamamlandığını göstermek için yazının üstünü çizer.
    completeWateringTask() {
        this.taskWatering.classList.add("taskDone");
    }

    // Park görevini UI üzerinde görünür hale getirir.
    showParkingTask() {
        this.showTask(this.taskParking);
    }

    // Sulama görevini UI üzerinde görünür hale getirir.
    showWateringTask() {
        this.showTask(this.taskWatering);
    }

    // Seçili saman balyasının bilgi panelini açar.
    showBaleInfo(bale) {
        this.baleInfoPanel.style.display = "block";
        this.baleSizeText.innerText = bale.userData.sizeName;

        if (bale.userData.sizeName === "Küçük") {
            this.baleSizeSlider.value = 0;
        } else if (bale.userData.sizeName === "Orta") {
            this.baleSizeSlider.value = 1;
        } else {
            this.baleSizeSlider.value = 2;
        }
    }

    hideBaleInfo() {
        this.baleInfoPanel.style.display = "none";
    }

    updateBaleSizeText(sizeName) {
        this.baleSizeText.innerText = sizeName;
    }

    // Sürahinin içindeki su miktarını UI üzerinde günceller.
    updateWateringCanWaterText(amount) {
        if (!this.wateringCanWaterText) return;

        if (amount <= 0) {
            this.wateringCanWaterText.innerText = "Boş";
        } else if (amount >= 100) {
            this.wateringCanWaterText.innerText = "100 ml / Full";
        } else {
            this.wateringCanWaterText.innerText = amount + " ml";
        }
    }

    showScreenMessage(message, permanent = false) {
        this.screenMessage.innerText = message;
        this.screenMessage.style.display = "block";

        if (!permanent) {
            setTimeout(() => {
                this.screenMessage.style.display = "none";
            }, 1400);
        }
    }

    setInfoText(text) {
        this.info.innerText = text;
    }
}