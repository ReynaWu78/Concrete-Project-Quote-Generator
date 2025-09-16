
type Stroke = {
    points: number[];
    colour: string;
    width: number;
    globalCompositeOperation?: GlobalCompositeOperation;
};

export class Memento {
    private state: Stroke[];

    public constructor(state: Stroke[]) {
        this.state = state;
    }

    public getState(): Stroke[] {
        return this.state;
    }
}