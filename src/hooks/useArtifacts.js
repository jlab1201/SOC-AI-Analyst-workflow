import { useState, useRef, useEffect } from 'react';
import { STORAGE_KEYS, CONNECTION_STATUS } from '../utils/constants';
import {
  secureStorage,
  sanitizeFileName,
  validateFile,
  validateWebhookUrl,
} from '../utils/security';

// Allowed file extensions for artifact uploads (security: prevents malicious file types)
const ALLOWED_UPLOAD_EXTENSIONS = [
  'txt', 'log', 'csv', 'json', 'xml', 'yaml', 'yml',
  'pdf', 'doc', 'docx', 'xls', 'xlsx',
  'png', 'jpg', 'jpeg', 'gif', 'svg',
  'pcap', 'pcapng', 'evtx', 'eml',
  'zip', 'gz', 'tar',
  'py', 'js', 'sh', 'ps1', 'bat', 'conf', 'ini', 'cfg',
];

/**
 * Hook for managing artifact uploads and folder selection.
 */
export function useArtifacts(webhookUrl, connectionStatus, chatId) {
  const [artifactsPath, setArtifactsPath] = useState('');
  const [uploadedArtifacts, setUploadedArtifacts] = useState([]);
  const artifactsFolderRef = useRef(null);

  useEffect(() => {
    const savedPath = secureStorage.get(STORAGE_KEYS.ARTIFACTS_PATH);
    if (savedPath) setArtifactsPath(savedPath);
  }, []);

  const saveArtifactsPath = (path) => {
    secureStorage.set(STORAGE_KEYS.ARTIFACTS_PATH, path);
    setArtifactsPath(path);
  };

  const uploadSingleFile = async (file) => {
    const validation = validateFile(file, {
      allowedExtensions: ALLOWED_UPLOAD_EXTENSIONS,
    });
    if (!validation.valid) {
      console.warn(`Skipping file: ${validation.error}`);
      return false;
    }

    const urlValidation = validateWebhookUrl(webhookUrl);
    if (!urlValidation.valid) return false;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('filename', sanitizeFileName(file.name));
    formData.append('chatId', chatId);
    formData.append('timestamp', new Date().toISOString());

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'x-action': 'upload-artifact' },
        body: formData,
        signal: controller.signal,
        credentials: 'omit',
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        setUploadedArtifacts((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            name: sanitizeFileName(file.name),
            size: file.size,
            uploadedAt: new Date(),
          },
        ]);
        return true;
      }
    } catch (error) {
      console.warn(`Upload failed for ${file.name}`);
    }
    return false;
  };

  const handleBrowseArtifactsFolder = async () => {
    try {
      if (!('showDirectoryPicker' in window)) {
        artifactsFolderRef.current?.click();
        return;
      }

      const dirHandle = await window.showDirectoryPicker({ mode: 'read' });
      setArtifactsPath(dirHandle.name);

      if (!webhookUrl || connectionStatus !== CONNECTION_STATUS.CONNECTED) {
        return;
      }

      const files = [];
      for await (const entry of dirHandle.values()) {
        if (entry.kind === 'file') {
          files.push(await entry.getFile());
        }
      }

      let successCount = 0;
      for (const file of files) {
        const uploaded = await uploadSingleFile(file);
        if (uploaded) successCount++;
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.warn('Error selecting folder');
      }
    }
  };

  const handleArtifactFilesSelect = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;
    if (!webhookUrl || connectionStatus !== CONNECTION_STATUS.CONNECTED) return;

    for (const file of files) {
      await uploadSingleFile(file);
    }
  };

  return {
    artifactsPath,
    setArtifactsPath: saveArtifactsPath,
    uploadedArtifacts,
    setUploadedArtifacts,
    artifactsFolderRef,
    handleBrowseArtifactsFolder,
    handleArtifactFilesSelect,
  };
}
