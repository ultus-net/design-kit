import { describe, expect, it } from 'vitest';
import { flattenVisible, type TreeNode, type VisibleNode } from './tree-model';

const tree: TreeNode[] = [
  {
    id: 'r1',
    label: 'Root 1',
    children: [
      { id: 'c1', label: 'Child 1', children: [{ id: 'gc1', label: 'Grandchild 1' }] },
      { id: 'c2', label: 'Child 2' }
    ]
  },
  {
    id: 'r2',
    label: 'Root 2',
    children: [{ id: 'c3', label: 'Child 3' }]
  },
  { id: 'r3', label: 'Root 3' }
];

const collapsedRoots: VisibleNode[] = [
  {
    id: 'r1',
    label: 'Root 1',
    depth: 0,
    parentId: null,
    hasChildren: true,
    expanded: false,
    posinset: 1,
    setsize: 3
  },
  {
    id: 'r2',
    label: 'Root 2',
    depth: 0,
    parentId: null,
    hasChildren: true,
    expanded: false,
    posinset: 2,
    setsize: 3
  },
  {
    id: 'r3',
    label: 'Root 3',
    depth: 0,
    parentId: null,
    hasChildren: false,
    expanded: false,
    posinset: 3,
    setsize: 3
  }
];

describe('flattenVisible', () => {
  it('returns the root siblings with a shared setsize when nothing is expanded', () => {
    expect(flattenVisible(tree, [])).toEqual(collapsedRoots);
  });

  it('includes the children of an expanded root', () => {
    expect(flattenVisible(tree, ['r1'])).toEqual([
      {
        id: 'r1',
        label: 'Root 1',
        depth: 0,
        parentId: null,
        hasChildren: true,
        expanded: true,
        posinset: 1,
        setsize: 3
      },
      {
        id: 'c1',
        label: 'Child 1',
        depth: 1,
        parentId: 'r1',
        hasChildren: true,
        expanded: false,
        posinset: 1,
        setsize: 2
      },
      {
        id: 'c2',
        label: 'Child 2',
        depth: 1,
        parentId: 'r1',
        hasChildren: false,
        expanded: false,
        posinset: 2,
        setsize: 2
      },
      {
        id: 'r2',
        label: 'Root 2',
        depth: 0,
        parentId: null,
        hasChildren: true,
        expanded: false,
        posinset: 2,
        setsize: 3
      },
      {
        id: 'r3',
        label: 'Root 3',
        depth: 0,
        parentId: null,
        hasChildren: false,
        expanded: false,
        posinset: 3,
        setsize: 3
      }
    ]);
  });

  it('includes grandchildren when the nested parent is also expanded', () => {
    expect(flattenVisible(tree, ['r1', 'c1'])).toEqual([
      {
        id: 'r1',
        label: 'Root 1',
        depth: 0,
        parentId: null,
        hasChildren: true,
        expanded: true,
        posinset: 1,
        setsize: 3
      },
      {
        id: 'c1',
        label: 'Child 1',
        depth: 1,
        parentId: 'r1',
        hasChildren: true,
        expanded: true,
        posinset: 1,
        setsize: 2
      },
      {
        id: 'gc1',
        label: 'Grandchild 1',
        depth: 2,
        parentId: 'c1',
        hasChildren: false,
        expanded: false,
        posinset: 1,
        setsize: 1
      },
      {
        id: 'c2',
        label: 'Child 2',
        depth: 1,
        parentId: 'r1',
        hasChildren: false,
        expanded: false,
        posinset: 2,
        setsize: 2
      },
      {
        id: 'r2',
        label: 'Root 2',
        depth: 0,
        parentId: null,
        hasChildren: true,
        expanded: false,
        posinset: 2,
        setsize: 3
      },
      {
        id: 'r3',
        label: 'Root 3',
        depth: 0,
        parentId: null,
        hasChildren: false,
        expanded: false,
        posinset: 3,
        setsize: 3
      }
    ]);
  });

  it('hides a child when any ancestor is collapsed', () => {
    const result = flattenVisible(tree, ['c1']);

    expect(result).toEqual(collapsedRoots);
    expect(result.map((node) => node.id)).not.toContain('c1');
    expect(result.map((node) => node.id)).not.toContain('gc1');
  });

  it('ignores unknown expanded ids', () => {
    expect(flattenVisible(tree, ['unknown'])).toEqual(collapsedRoots);
  });

  it('never expands a leaf even when its id is in expanded', () => {
    const result = flattenVisible(tree, ['r3']);

    expect(result[2]).toMatchObject({ id: 'r3', hasChildren: false, expanded: false });
    expect(result.map((node) => node.id)).toEqual(['r1', 'r2', 'r3']);
  });

  it('does not mutate the tree or the expanded array', () => {
    const treeSnapshot = structuredClone(tree);
    const expanded = ['r1', 'c1'];

    flattenVisible(tree, expanded);

    expect(tree).toEqual(treeSnapshot);
    expect(expanded).toEqual(['r1', 'c1']);
  });
});
