/**
 * @file competency.ts
 * @description The competency questions for the five fun pillars
 * (CITY-WORLD-R045, constitution R-G8). A question is answered by a
 * named test, or it is a named playtest with an owner row.
 */
export interface CompetencyQuestion {
    id: string;
    question: string;
    kind: 'test' | 'playtest';
    /** The test that answers it (`file::name`), or the owner row of the playtest. */
    answer: string;
}
export declare const COMPETENCY_QUESTIONS: readonly CompetencyQuestion[];
//# sourceMappingURL=competency.d.ts.map