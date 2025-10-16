import { PolygonData, LineData, CurveData, RectangleData, CircleData } from "../types";

/**
 * A union type representing any shape that can be drawn.
 */
export type Shape = PolygonData | LineData | CurveData | RectangleData | CircleData;

/**
 * The Memento interface provides a way to retrieve the memento's state.
 */
export interface Memento {
    getState(): Shape[];
}

/**
 * The Concrete Memento contains the state of the Originator.
 */
export class ConcreteMemento implements Memento {
    private readonly state: Shape[];
    private readonly date: string;

    constructor(state: Shape[]) {
        // Deep copy the state to prevent mutations from outside
        this.state = JSON.parse(JSON.stringify(state));
        this.date = new Date().toISOString();
    }

    /**
     * The Originator uses this method when restoring its state.
     */
    public getState(): Shape[] {
        return this.state;
    }

    public getDate(): string {
        return this.date;
    }
}