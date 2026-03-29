<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { VueFlow, useVueFlow, Panel } from '@vue-flow/core';
import { Background } from '@vue-flow/background';
import { Controls } from '@vue-flow/controls';
import { useMindNoteStore } from '../../store/mind-note';
import { ProjectFile } from '../../lib/core/types';

const store = useMindNoteStore();
const { nodes, edges, setNodes, setEdges, fitView } = useVueFlow();

const buildGraph = (node: ProjectFile, parentId?: string, x = 0, y = 0, depth = 0) => {
  const currentNodes: any[] = [];
  const currentEdges: any[] = [];

  const id = node.path;
  
  currentNodes.push({
    id,
    label: node.name,
    data: { node },
    type: node.kind === 'directory' ? 'default' : 'output',
    position: { x, y },
    style: {
      backgroundColor: node.included 
        ? (node.kind === 'directory' ? '#1e293b' : '#312e81') 
        : '#0f172a',
      color: node.included ? '#f8fafc' : '#475569',
      border: node.included ? '1px solid #6366f1' : '1px solid #1e293b',
      borderRadius: '8px',
      fontSize: '10px',
      padding: '4px 8px',
      width: 120,
      opacity: node.included ? 1 : 0.5,
    },
  });

  if (parentId) {
    currentEdges.push({
      id: `e-${parentId}-${id}`,
      source: parentId,
      target: id,
      animated: node.included,
      style: { stroke: node.included ? '#6366f1' : '#1e293b' },
    });
  }

  if (node.children) {
    let childY = y - ((node.children.length - 1) * 50) / 2;
    for (const child of node.children) {
      const { nodes: childNodes, edges: childEdges } = buildGraph(child, id, x + 200, childY, depth + 1);
      currentNodes.push(...childNodes);
      currentEdges.push(...childEdges);
      childY += 60;
    }
  }

  return { nodes: currentNodes, edges: currentEdges };
};

const updateGraph = () => {
  if (!store.root) return;
  const { nodes: newNodes, edges: newEdges } = buildGraph(store.root);
  setNodes(newNodes);
  setEdges(newEdges);
  setTimeout(() => fitView(), 100);
};

watch(() => store.root, updateGraph, { deep: true });

onMounted(() => {
  if (store.root) updateGraph();
});

const onNodeClick = ({ node }: any) => {
  store.toggleInclusion(node.data.node);
};
</script>

<template>
  <div class="w-full h-full">
    <VueFlow
      :nodes="nodes"
      :edges="edges"
      @node-click="onNodeClick"
      class="bg-slate-950"
      :fit-view-on-init="true"
    >
      <Background color="#1e293b" :gap="20" />
      <Controls />
      
      <Panel position="top-right" class="bg-slate-900/80 p-2 rounded border border-slate-800 text-xs text-slate-400">
        Click nodes to toggle AI context
      </Panel>
    </VueFlow>
  </div>
</template>

<style>
@import '@vue-flow/core/dist/style.css';
@import '@vue-flow/core/dist/theme-default.css';

.vue-flow__node {
  cursor: pointer;
  transition: all 0.2s ease;
}

.vue-flow__node:hover {
  filter: brightness(1.2);
  transform: scale(1.05);
}

.vue-flow__handle {
  display: none;
}
</style>
