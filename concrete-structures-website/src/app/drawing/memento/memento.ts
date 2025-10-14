
/**

 * @file This file contains the Memento class, which is part of the Memento design pattern.

 * It is used to store the state of the drawing canvas.

 */

type Stroke = {

    points: number[];

    colour: string;

    width: number;

    globalCompositeOperation?: GlobalCompositeOperation;

};



/**

 * The Memento class stores a snapshot of the drawing state.

 */

export class Memento {

    private state: Stroke[];



    /**

     * Creates an instance of Memento.

     * @param state - The state to store.

     */

    public constructor(state: Stroke[]) {

        this.state = state;

    }



    /**

     * Gets the stored state.

     * @returns The stored state.

     */

    public getState(): Stroke[] {

        return this.state;

    }

}
