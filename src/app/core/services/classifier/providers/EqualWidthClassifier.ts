import { IClassifierProvider } from './IClassifierProvider';

export class EqualWidthClassifier implements IClassifierProvider {
    getIntervals(data: number[], numberOfClasses: number): number[] {
        let sorted = [...data].sort((a, b) => a - b);
        let min = sorted[0];
        let max = sorted[sorted.length - 1];
        let intervalWidth = (max - min) / numberOfClasses;
        let intervals: number[] = [];
        for (let i = 0; i < numberOfClasses; i++) {
            intervals.push(min + i * intervalWidth);
        }
        return intervals;
    }
}