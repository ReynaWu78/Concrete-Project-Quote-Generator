
/**
 * @file This file contains the Originator class, which is part of the Memento design pattern.
 * It is used to manage the history of the drawing canvas.
 */
import { Memento } from "./memento";
type Stroke = {
    points: number[];
    colour: string;
    width: number;
    globalCompositeOperation?: GlobalCompositeOperation;
};

/**
 * The Originator class manages the history of the drawing state.
 * It allows undoing and redoing actions.
 */
export default class Originator {
    private undoList: Memento[];
    private actionList: Memento[]
    private redoList: Memento[]; // worry about later
    
    /**
     * Creates an instance of Originator.
     */
    constructor() {
        this.undoList = []
        this.redoList = []
        this.actionList = []
    }

    /**
     * Saves the current state to the history.
     * @param state - The current state to save.
     * @param redo - Whether this is a redo action.
     */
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

    /**
     * Undoes the last action.
     * @returns The previous state.
     */
    public undo(): Stroke[] {
        const val = this.undoList.pop();
        if (val) return val.getState();
        else {
            this.actionList = [];
            return []
        };
    }

    /**
     * Gets the undo list.
     */
    public getUndoList(): void {
        console.log(this.undoList.length);
    }
}

/**
 * An instance of the Originator class.
 */
export const originator = new Originator();

