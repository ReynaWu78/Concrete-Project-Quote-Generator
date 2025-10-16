import { Shape, Memento, ConcreteMemento } from "./memento";

/**
 * The Originator holds some important state that may change over time. It also
 * defines a method for saving the state inside a memento and another method
 * for restoring the state from it.
 */
export class Originator {
    private state: Shape[];

    constructor(state: Shape[]) {
        this.state = state;
    }

    /**
     * Saves the current state inside a memento.
     */
    public save(): Memento {
        return new ConcreteMemento(this.state);
    }

    /**
     * Restores the Originator's state from a memento object.
     */
    public restore(memento: Memento): void {
        this.state = memento.getState();
    }

    public getState(): Shape[] {
        return this.state;
    }

    public setState(state: Shape[]): void {
        this.state = state;
    }
}