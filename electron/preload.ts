import type { WindowApi } from '@shared/types'
import { contextBridge, ipcRenderer } from 'electron'

function invoke<K extends keyof WindowApi>(channel: K, ...args: Parameters<WindowApi[K]>) {
  return ipcRenderer.invoke(channel, ...args) as ReturnType<WindowApi[K]>
}

const api: WindowApi = {
  'clients:list': () => invoke('clients:list'),
  'clients:get': id => invoke('clients:get', id),
  'clients:create': input => invoke('clients:create', input),
  'clients:update': input => invoke('clients:update', input),
  'clients:archive': id => invoke('clients:archive', id),
  'clients:delete': id => invoke('clients:delete', id),

  'contacts:listByClient': clientId => invoke('contacts:listByClient', clientId),
  'contacts:create': input => invoke('contacts:create', input),
  'contacts:update': input => invoke('contacts:update', input),
  'contacts:delete': id => invoke('contacts:delete', id),

  'projects:pickRootFolder': () => invoke('projects:pickRootFolder'),
  'projects:list': () => invoke('projects:list'),
  'projects:listByClient': clientId => invoke('projects:listByClient', clientId),
  'projects:get': id => invoke('projects:get', id),
  'projects:create': input => invoke('projects:create', input),
  'projects:update': input => invoke('projects:update', input),
  'projects:setMode': (id, mode) => invoke('projects:setMode', id, mode),
  'projects:archive': id => invoke('projects:archive', id),
  'projects:delete': id => invoke('projects:delete', id),

  'requirements:listByProject': projectId => invoke('requirements:listByProject', projectId),
  'requirements:get': id => invoke('requirements:get', id),
  'requirements:create': input => invoke('requirements:create', input),
  'requirements:update': input => invoke('requirements:update', input),
  'requirements:reorder': (projectId, orderedIds) => invoke('requirements:reorder', projectId, orderedIds),
  'requirements:delete': id => invoke('requirements:delete', id),

  'breakdownItems:listByRequirement': requirementId => invoke('breakdownItems:listByRequirement', requirementId),
  'breakdownItems:create': input => invoke('breakdownItems:create', input),
  'breakdownItems:update': input => invoke('breakdownItems:update', input),
  'breakdownItems:check': (id, isChecked) => invoke('breakdownItems:check', id, isChecked),
  'breakdownItems:promote': (id, projectId) => invoke('breakdownItems:promote', id, projectId),
  'breakdownItems:reorder': (requirementId, orderedIds) => invoke('breakdownItems:reorder', requirementId, orderedIds),
  'breakdownItems:delete': id => invoke('breakdownItems:delete', id),

  'questions:listByProject': projectId => invoke('questions:listByProject', projectId),
  'questions:create': input => invoke('questions:create', input),
  'questions:update': input => invoke('questions:update', input),
  'questions:answer': (id, answer) => invoke('questions:answer', id, answer),
  'questions:promoteAnswer': (id, projectId) => invoke('questions:promoteAnswer', id, projectId),
  'questions:delete': id => invoke('questions:delete', id),

  'workItems:listByProject': projectId => invoke('workItems:listByProject', projectId),
  'workItems:listByRequirement': requirementId => invoke('workItems:listByRequirement', requirementId),
  'workItems:listByMilestone': milestoneId => invoke('workItems:listByMilestone', milestoneId),
  'workItems:get': id => invoke('workItems:get', id),
  'workItems:create': input => invoke('workItems:create', input),
  'workItems:update': input => invoke('workItems:update', input),
  'workItems:moveStatus': (id, status, sortOrder) => invoke('workItems:moveStatus', id, status, sortOrder),
  'workItems:reorder': (projectId, status, orderedIds) => invoke('workItems:reorder', projectId, status, orderedIds),
  'workItems:bulkSetDelivery': (ids, deliveryStatus) => invoke('workItems:bulkSetDelivery', ids, deliveryStatus),
  'workItems:delete': id => invoke('workItems:delete', id),

  'workItemEvents:listByItem': workItemId => invoke('workItemEvents:listByItem', workItemId),

  'milestones:listByProject': projectId => invoke('milestones:listByProject', projectId),
  'milestones:get': id => invoke('milestones:get', id),
  'milestones:create': input => invoke('milestones:create', input),
  'milestones:update': input => invoke('milestones:update', input),
  'milestones:complete': id => invoke('milestones:complete', id),
  'milestones:delete': id => invoke('milestones:delete', id),

  'inbox:listByProject': projectId => invoke('inbox:listByProject', projectId),
  'inbox:create': input => invoke('inbox:create', input),
  'inbox:update': input => invoke('inbox:update', input),
  'inbox:convertToRequirement': (id, projectId) => invoke('inbox:convertToRequirement', id, projectId),
  'inbox:convertToWorkItem': (id, projectId) => invoke('inbox:convertToWorkItem', id, projectId),
  'inbox:askQuestion': (id, projectId) => invoke('inbox:askQuestion', id, projectId),
  'inbox:delete': id => invoke('inbox:delete', id),

  'clientUpdates:listByProject': projectId => invoke('clientUpdates:listByProject', projectId),
  'clientUpdates:create': input => invoke('clientUpdates:create', input),
  'clientUpdates:update': input => invoke('clientUpdates:update', input),
  'clientUpdates:markSent': id => invoke('clientUpdates:markSent', id),
  'clientUpdates:delete': id => invoke('clientUpdates:delete', id),

  'attachments:listByEntity': (entityType, entityId) => invoke('attachments:listByEntity', entityType, entityId),
  'attachments:save': input => invoke('attachments:save', input),
  'attachments:saveFromUrl': input => invoke('attachments:saveFromUrl', input),
  'attachments:saveBuffer': input => invoke('attachments:saveBuffer', input),
  'attachments:getDataUrl': id => invoke('attachments:getDataUrl', id),
  'attachments:delete': id => invoke('attachments:delete', id),
  'attachments:openFile': id => invoke('attachments:openFile', id),
  'attachments:pickFile': () => invoke('attachments:pickFile'),

  'snippets:listByEntity': (entityType, entityId) => invoke('snippets:listByEntity', entityType, entityId),
  'snippets:create': input => invoke('snippets:create', input),
  'snippets:update': input => invoke('snippets:update', input),
  'snippets:delete': id => invoke('snippets:delete', id),

  'decisions:listByEntity': (entityType, entityId) => invoke('decisions:listByEntity', entityType, entityId),
  'decisions:create': input => invoke('decisions:create', input),
  'decisions:update': input => invoke('decisions:update', input),
  'decisions:delete': id => invoke('decisions:delete', id),

  'links:listByEntity': (entityType, entityId) => invoke('links:listByEntity', entityType, entityId),
  'links:create': input => invoke('links:create', input),
  'links:delete': id => invoke('links:delete', id),
  'links:openExternal': url => invoke('links:openExternal', url),

  'labels:list': () => invoke('labels:list'),
  'labels:create': input => invoke('labels:create', input),
  'labels:update': input => invoke('labels:update', input),
  'labels:delete': id => invoke('labels:delete', id),

  'dropdowns:listByField': field => invoke('dropdowns:listByField', field),
  'dropdowns:create': input => invoke('dropdowns:create', input),
  'dropdowns:reorder': (field, orderedIds) => invoke('dropdowns:reorder', field, orderedIds),
  'dropdowns:delete': id => invoke('dropdowns:delete', id),

  'git:getStatus': projectId => invoke('git:getStatus', projectId),
  'git:getLog': (projectId, limit) => invoke('git:getLog', projectId, limit),

  'system:getAppVersion': () => invoke('system:getAppVersion'),
  'system:getDbPath': () => invoke('system:getDbPath'),
  'system:exportDb': () => invoke('system:exportDb'),
  'system:importDb': () => invoke('system:importDb'),

  'window:minimize': () => invoke('window:minimize'),
  'window:maximize': () => invoke('window:maximize'),
  'window:close': () => invoke('window:close'),
  'window:isMaximized': () => invoke('window:isMaximized'),
}

contextBridge.exposeInMainWorld('api', api)
