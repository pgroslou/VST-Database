SELECT VSTDownloads.VSTID,
    vstplugins.name,
    VSTDownloads.Downloads
FROM vstplugins,
    VSTDownloads
WHERE VSTDownloads.VSTID = vstplugins.id
ORDER BY vstplugins.name;