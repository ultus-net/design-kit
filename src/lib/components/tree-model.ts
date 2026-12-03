export interface TreeNode {
  id: string;
  label: string;
  children?: TreeNode[];
}

export interface VisibleNode {
  id: string;
  label: string;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
  expanded: boolean;
  posinset: number;
  setsize: number;
}

export function flattenVisible(items: TreeNode[], expanded: readonly string[]): VisibleNode[] {
  const expandedIds = new Set(expanded);
  const result: VisibleNode[] = [];

  function visit(siblings: TreeNode[], depth: number, parentId: string | null): void {
    siblings.forEach((node, index) => {
      const hasChildren = (node.children?.length ?? 0) > 0;
      const isExpanded = hasChildren && expandedIds.has(node.id);

      result.push({
        id: node.id,
        label: node.label,
        depth,
        parentId,
        hasChildren,
        expanded: isExpanded,
        posinset: index + 1,
        setsize: siblings.length
      });

      // Recursing only from an expanded node enforces that a child is visible
      // only when every ancestor is expanded, with no separate visibility check.
      if (isExpanded && node.children) {
        visit(node.children, depth + 1, node.id);
      }
    });
  }

  visit(items, 0, null);
  return result;
}
