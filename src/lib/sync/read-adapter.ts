import type { FieldObservation, ReconciliationSource } from './reconciliation.ts';

export interface ReadAdapter<TSnapshot> {
  source: ReconciliationSource;
  readOnly: true;
  fetchSnapshot(stableId: string): Promise<TSnapshot>;
  toObservations(snapshot: TSnapshot): FieldObservation[];
}

export interface RoadmapFixture {
  stableId: string;
  title: string;
  technicalStatus: string;
  sourceVersion: string;
  observedAt: string;
}

export function fixtureReadAdapter(source: ReconciliationSource, fixture: RoadmapFixture): ReadAdapter<RoadmapFixture> {
  return {
    source,
    readOnly: true,
    async fetchSnapshot(stableId) {
      if (stableId !== fixture.stableId) throw new Error('fixture_not_found');
      return fixture;
    },
    toObservations(snapshot) {
      return [
        { field: 'title', value: snapshot.title, source, observedAt: snapshot.observedAt, sourceVersion: snapshot.sourceVersion },
        { field: 'technicalStatus', value: snapshot.technicalStatus, source, observedAt: snapshot.observedAt, sourceVersion: snapshot.sourceVersion },
      ];
    },
  };
}
