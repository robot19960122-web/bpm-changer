(() => {
  'use strict';

  const input = document.getElementById('audio-file');
  const status = document.getElementById('detector-status');
  const retry = document.getElementById('detector-retry');
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  let current = null;

  function release(job) {
    if (job.reader.readyState === FileReader.LOADING) job.reader.abort();
    const context = job.context;
    job.context = null;
    if (context && context.state !== 'closed') {
      void context.close().catch(() => {});
    }
  }

  async function checkFile(file) {
    const previous = current;
    const job = { reader: new FileReader(), context: null };
    current = job;
    if (previous) release(previous);

    retry.hidden = true;
    let failure = 'Could not read this file. Choose an audio file and try again.';
    try {
      if (!file.size) {
        failure = 'This file is empty. Choose a non-empty audio file and try again.';
        throw new Error(failure);
      }

      status.textContent = 'Reading audio file…';
      const bytes = await new Promise((resolve, reject) => {
        const reader = job.reader;
        reader.onload = () => resolve(reader.result);
        reader.onerror = reader.onabort = () => reject(new Error('File read did not complete.'));
        reader.readAsArrayBuffer(file);
      });
      if (current !== job) return;

      status.textContent = 'Decoding audio… This may take a while.';
      failure = 'Could not start audio decoding in this browser. Try again or use another browser.';
      job.context = new AudioContext();
      failure = 'Could not decode this file as audio. Choose a supported audio file and try again.';
      await job.context.decodeAudioData(bytes);
      if (current === job) {
        status.textContent = 'Audio decoded successfully. No BPM was estimated.';
      }
    } catch {
      if (current === job) {
        status.textContent = failure;
        retry.hidden = false;
      }
    } finally {
      release(job);
      if (current === job) current = null;
    }
  }

  if (!AudioContext) {
    status.textContent = 'This browser does not support audio decoding here. You can still use the guide below.';
    return;
  }

  input.addEventListener('change', () => {
    const file = input.files[0];
    // Dismissing the picker leaves the current check and its status unchanged.
    if (!file) return;
    input.value = '';
    void checkFile(file);
  });

  retry.addEventListener('click', () => {
    input.focus();
    input.click();
  });

  window.addEventListener('pagehide', () => {
    if (!current) return;
    const job = current;
    current = null;
    release(job);
    status.textContent = 'Audio check canceled. Choose a file to try again.';
    retry.hidden = false;
  });

  input.disabled = false;
  status.textContent = 'Ready to check an audio file.';
})();
