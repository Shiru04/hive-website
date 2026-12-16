import * as migration_20261215_170420_initial from './20261215_170420_initial';
import * as migration_20261216_174502_blog_posts from './20261216_174502_blog_posts';
import * as migration_20261216_180008_blog_v2 from './20261216_180008_blog_v2';
import * as migration_20261216_190000_demo_post from './20261216_190000_demo_post';
import * as migration_20261216_191500_demo_images from './20261216_191500_demo_images';

export const migrations = [
  {
    up: migration_20261215_170420_initial.up,
    down: migration_20261215_170420_initial.down,
    name: '20261215_170420_initial',
  },
  {
    up: migration_20261216_174502_blog_posts.up,
    down: migration_20261216_174502_blog_posts.down,
    name: '20261216_174502_blog_posts',
  },
  {
    up: migration_20261216_180008_blog_v2.up,
    down: migration_20261216_180008_blog_v2.down,
    name: '20261216_180008_blog_v2'
  },
  {
    up: migration_20261216_190000_demo_post.up,
    down: migration_20261216_190000_demo_post.down,
    name: '20261216_190000_demo_post',
  },
  {
    up: migration_20261216_191500_demo_images.up,
    down: migration_20261216_191500_demo_images.down,
    name: '20261216_191500_demo_images',
  },
];
