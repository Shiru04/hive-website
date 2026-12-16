import * as migration_20261215_170420_initial from './20261215_170420_initial';

export const migrations = [
  {
    up: migration_20261215_170420_initial.up,
    down: migration_20261215_170420_initial.down,
    name: '20261215_170420_initial'
  },
];
