import * as migration_20261215_170420_initial from './20261215_170420_initial';
import * as migration_20261216_174502_blog_posts from './20261216_174502_blog_posts';

export const migrations = [
  {
    up: migration_20261215_170420_initial.up,
    down: migration_20261215_170420_initial.down,
    name: '20261215_170420_initial',
  },
  {
    up: migration_20261216_174502_blog_posts.up,
    down: migration_20261216_174502_blog_posts.down,
    name: '20261216_174502_blog_posts'
  },
];
