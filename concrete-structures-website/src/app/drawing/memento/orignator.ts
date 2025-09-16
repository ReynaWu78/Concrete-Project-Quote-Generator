
import { Memento } from "./memento";
type Stroke = {
    points: number[];
    colour: string;
    width: number;
    globalCompositeOperation?: GlobalCompositeOperation;
};

export default class Originator {
    private undoList: Memento[];
    private actionList: Memento[]
    private redoList: Memento[]; // worry about later
    
    constructor() {
        this.undoList = []
        this.redoList = []
        this.actionList = []
    }

    public action(state: Stroke[], redo: boolean = false): void {
        if (this.actionList.length == 0) {
            this.actionList.push(new Memento(state));
        } else {
            const check = this.actionList[this.actionList.length - 1];
            if (JSON.stringify(check.getState()) !== JSON.stringify(state)) {
                const elem = this.actionList.length -1
                this.actionList.push(new Memento(state));
                this.undoList.push(this.actionList[elem]);
            }
        }
        
        if (redo) this.redoList.push(new Memento(state));
    }

    public undo(): Stroke[] {
        const val = this.undoList.pop();
        if (val) return val.getState();
        else {
            this.actionList = [];
            return []
        };
    }

    public getUndoList(): void {
        console.log(this.undoList.length);
    }
}

export const originator = new Originator();

