class CollisionSystem {
    constructor(truck, collidableObjects, barn) { // Çarpışma sistemi kamyon, çarpışılabilir objeler ve ahır bilgisiyle başlatılır.
        this.truck = truck;
        this.collidableObjects = collidableObjects;
        this.barn = barn;
        this.selectedBaleGetter = null;
    }

    setSelectedBaleGetter(callback) {
        this.selectedBaleGetter = callback;
    }

    // Kamyonun herhangi bir objeyle çarpışıp çarpışmadığını kontrol eder.
    isTruckColliding() {
        const truckBox = new THREE.Box3().setFromObject(this.truck.group);
        truckBox.expandByScalar(-0.2);

        const selectedBale = this.selectedBaleGetter ? this.selectedBaleGetter() : null; // O anda seçili olan balya bilgisi alınır.

        // Tüm çarpışılabilir objeler sırayla kontrol edilir.
        for (let i = 0; i < this.collidableObjects.length; i++) {
            const obj = this.collidableObjects[i];

            if (obj === selectedBale) continue; // Seçili balya ile çarpışma kontrolü yapılmaz.
            if (this.truck.loadedBales.includes(obj)) continue; // Kamyona yüklenmiş balyalarla çarpışma kontrolü yapılmaz.
            if (obj === this.barn.group && this.barn.isTruckInDeliveryZone(this.truck.group)) continue; // Kamyon teslim alanındaysa ahırla çarpışma geçici olarak yok sayılır.

            const objectBox = new THREE.Box3().setFromObject(obj);

            // Kamyon kutusu obje kutusuyla kesişiyorsa çarpışma vardır.
            if (truckBox.intersectsBox(objectBox)) {
                return true;
            }
        }

        return false;
    }
}