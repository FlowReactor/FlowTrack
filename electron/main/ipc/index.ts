import { registerAttachmentHandlers } from './attachments.ipc'
import { registerBreakdownItemHandlers } from './breakdown_items.ipc'
import { registerClientUpdateHandlers } from './client_updates.ipc'
import { registerClientHandlers } from './clients.ipc'
import { registerContactHandlers } from './contacts.ipc'
import { registerCustomizationHandlers } from './customization.ipc'
import { registerDecisionHandlers } from './decisions.ipc'
import { registerGitHandlers } from './git.ipc'
import { registerInboxHandlers } from './inbox.ipc'
import { registerLinkHandlers } from './links.ipc'
import { registerMilestoneHandlers } from './milestones.ipc'
import { registerProjectHandlers } from './projects.ipc'
import { registerQuestionHandlers } from './questions.ipc'
import { registerRequirementHandlers } from './requirements.ipc'
import { registerSnippetHandlers } from './snippets.ipc'
import { registerSystemHandlers } from './system.ipc'
import { registerWindowHandlers } from './window.ipc'
import { registerWorkItemEventHandlers } from './workItemEvents.ipc'
import { registerWorkItemHandlers } from './workItems.ipc'

export function registerAllHandlers() {
  registerWindowHandlers()
  registerClientHandlers()
  registerContactHandlers()
  registerProjectHandlers()
  registerRequirementHandlers()
  registerBreakdownItemHandlers()
  registerQuestionHandlers()
  registerWorkItemHandlers()
  registerMilestoneHandlers()
  registerInboxHandlers()
  registerClientUpdateHandlers()
  registerAttachmentHandlers()
  registerSnippetHandlers()
  registerDecisionHandlers()
  registerLinkHandlers()
  registerCustomizationHandlers()
  registerSystemHandlers()
  registerGitHandlers()
  registerWorkItemEventHandlers()
}
