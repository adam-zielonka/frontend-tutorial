import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';
import pages from './course/navigation.json';
import chapters from './course/chapters.json';

const sidebars: SidebarsConfig = {
  tutorial: ['README', ...chapters.map(({id, title}, i) => {
    const chapter = String(i + 1).padStart(2, '0');
    return {
      type: 'category' as const,
      label: `${i + 1}. ${title}`,
      link: {type: 'doc' as const, id},
      items: pages.filter(page => page.chapter === chapter).map(page => page.id),
    };
  }), 'course-help'],
};
export default sidebars;
