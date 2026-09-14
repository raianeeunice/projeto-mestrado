import { environment } from '@/environments/environments';
import { computed, Injectable, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { addDoc, collection, getFirestore, onSnapshot } from 'firebase/firestore';

export interface Item {
    id?: string;
    name: string;
}

@Injectable({
    providedIn: 'root'
})
export class DataService {
    private app = initializeApp(environment.firebase);
    private db = getFirestore(this.app);

    private _items = signal<Item[]>([]);

    public items = computed(() => this._items());

    constructor() {
        this.listenToItems();
    }

    private listenToItems() {
        const itemCollection = collection(this.db, 'items');
        onSnapshot(itemCollection, (snapshot) => {
            const updatedItems = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data()
            })) as Item[];

            this._items.set(updatedItems);
        });
    }

    async addItem(name: string) {
        const itemCollection = collection(this.db, 'items');
        await addDoc(itemCollection, { name });
    }
}
