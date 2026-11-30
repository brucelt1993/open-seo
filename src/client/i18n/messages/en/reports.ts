export const reportsEn = {
  "reports.index.description":
    "HTML reports your agents saved to this project.",
  "reports.index.templatesButton": "Templates",
  "reports.index.loadError": "Failed to load reports",
  "reports.list.emptyTitle": "No reports yet",
  "reports.list.emptyDescription":
    "Ask your AI agent for an SEO audit or a competitor analysis and its report is saved here.",
  "reports.list.setupAgent": "Set up your agent",
  "reports.list.columns.title": "Title",
  "reports.list.columns.createdBy": "Created by",
  "reports.list.columns.type": "Type",
  "reports.list.columns.updated": "Updated",
  "reports.list.actionsAriaLabel": "Actions for {title}",
  "reports.list.recentLimitNote": "Showing the {count} most recent reports.",
  "reports.detail.loadErrorFallback": "Failed to load the report",
  "reports.detail.loadErrorTitle": "Couldn't load the report",
  "reports.detail.notFoundTitle": "Report not found",
  "reports.detail.notFoundDescription":
    "This report does not exist or you do not have access to it.",
  "reports.detail.meta.createdBy": "Created by",
  "reports.detail.meta.type": "Type",
  "reports.detail.meta.updated": "Updated",
  "reports.detail.actions.share": "Share",
  "reports.detail.actions.menuAriaLabel": "Report actions",
  "reports.detail.viewer.fullScreen": "Full screen",
  "reports.detail.viewer.openInNewTab": "Open in new tab",
  "reports.detail.viewer.exitFullScreen": "Exit",
  "reports.delete.successToast": "Report deleted",
  "reports.delete.title": "Delete “{title}”?",
  "reports.delete.confirmLabel": "Delete report",
  "reports.delete.description": "This cannot be undone.",
  "reports.share.title": "Share",
  "reports.share.publicLinkLabel": "Public link",
  "reports.share.publicDescription":
    "Anyone with the link can view. No sign-in needed.",
  "reports.share.privateDescription":
    "Only members of your organization can open it. A link that was open can keep loading for up to a minute.",
  "reports.share.linkAriaLabel": "Share link",
  "reports.share.openLinkAriaLabel": "Open link",
  "reports.share.openLinkTitle": "Open",
  "reports.share.copyLink": "Copy link",
  "reports.share.copiedToast": "Link copied",
  "reports.share.copyError": "Clipboard not available",
  "reports.share.linkNotice":
    "Shows the latest saved version. Hidden from search engines.",
  "reports.share.linkNoticeWithTime":
    "Shows the latest saved version. Hidden from search engines. Link created {time}.",
  "reports.share.updateError": "Failed to update sharing",
  "reports.templates.description":
    "Reusable briefs your agents follow when they write a report: who it is for, which sections it has, and how it should sound.",
  "reports.templates.newButton": "New template",
  "reports.templates.loadError": "Failed to load templates",
  "reports.templates.deletedToast": "Template deleted",
  "reports.templates.deleteTitle": "Delete “{name}”?",
  "reports.templates.deleteConfirmLabel": "Delete template",
  "reports.templates.deleteDescription":
    "Reports already written from it are not affected.",
  "reports.templatesList.emptyTitle": "No templates yet",
  "reports.templatesList.emptyDescription":
    "A template is a reusable brief for a kind of report: who it is for, which sections it has, how it sounds.",
  "reports.templatesList.columns.name": "Name",
  "reports.templatesList.columns.description": "Description",
  "reports.templatesList.columns.updated": "Updated",
  "reports.templatesList.actionsAriaLabel": "Actions for {name}",
  "reports.templateForm.validation.nameRequired": "Give the template a name.",
  "reports.templateForm.validation.nameTooLong":
    "Name must be {max} characters or less.",
  "reports.templateForm.validation.descriptionRequired":
    "Say in one line when to use this template.",
  "reports.templateForm.validation.descriptionTooLong":
    "Description must be {max} characters or less.",
  "reports.templateForm.validation.instructionsRequired":
    "Say who the report is for and which sections it has.",
  "reports.templateForm.validation.instructionsTooLong":
    "Instructions must be {max} characters or less.",
  "reports.templateForm.errors.duplicateName":
    'A template named "{name}" already exists in this project. Choose another name.',
  "reports.templateForm.errors.projectLimit":
    "This project already has {max} report templates, the limit. Delete one first.",
  "reports.templateForm.createdToast": "Template created",
  "reports.templateForm.savedToast": "Template saved",
  "reports.templateForm.newTitle": "New template",
  "reports.templateForm.editTitle": "Edit template",
  "reports.templateForm.createButton": "Create template",
  "reports.templateForm.fields.name.label": "Name",
  "reports.templateForm.fields.name.placeholder": "Monthly client check-in",
  "reports.templateForm.fields.description.label": "Description",
  "reports.templateForm.fields.description.hint":
    "One line saying when to use it. This is what an agent reads to decide.",
  "reports.templateForm.fields.description.placeholder":
    "The monthly update we send retainer clients.",
  "reports.templateForm.fields.instructions.label": "Instructions",
  "reports.templateForm.fields.instructions.hint":
    "Brand voice for the whole project lives in Context › Writing preferences.",
  "reports.templateForm.fields.instructions.placeholder":
    "Audience: the client's marketing lead, not technical.\nSections, in order: Where we are / What we did this month / What moved / What to expect next.\nTone: plain and confident. Gloss every SEO term. No exclamation points.\nSign off as: Acme SEO\nAccent: #1C4ED8",
} as const;
