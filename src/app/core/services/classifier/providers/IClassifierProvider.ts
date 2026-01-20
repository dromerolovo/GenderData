export interface IClassifierProvider {
    getIntervals(data: number[], numberOfClasses: number): number[];
}