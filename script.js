const adminEmail = 'Strokeyefx@gmail.com';
const formSubmitEndpoint = 'https://formsubmit.co/ajax/Strokeyefx@gmail.com';

window.onload = () => {
  // No extra initialization needed for the mail delivery path.
};

function handleDownload(button) {
  const fileName = button.dataset.filename;
  const fileUrl = button.dataset.fileurl;
  const fileLink = location.origin + '/' + fileUrl;
  const downloadTime = new Date().toLocaleString();
  const userAgent = navigator.userAgent;
  const payload = {
    fileName,
    fileUrl: fileLink,
    downloadTime,
    userAgent,
  };

  showModal('Preparing your download...', `File: ${fileName}`);
  sendDownloadNotification(payload)
    .then(() => {
      showToast(`Notification sent to admin for ${fileName}`);
      triggerDownload(fileUrl, fileName);
      updateModal('Download ready', `A notification was sent to ${adminEmail}.`);
    })
    .catch((error) => {
      console.error(error);
      showToast('Notification service not configured. Using fallback mail link.', true);
      openMailFallback(payload);
      triggerDownload(fileUrl, fileName);
      updateModal('Download ready', 'You may need to complete the notification via your email client.');
    });
}

async function sendDownloadNotification({ fileName, fileUrl, downloadTime, userAgent }) {
  const response = await fetch(formSubmitEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      name: 'Website Download Alert',
      email: adminEmail,
      subject: `Download alert: ${fileName}`,
      message: `A file was downloaded from the website.\n\nFile: ${fileName}\nURL: ${fileUrl}\nTime: ${downloadTime}\nUser Agent: ${userAgent}`,
      _captcha: 'false',
      _template: 'table',
      _subject: `Download alert: ${fileName}`
    })
  });

  if (!response.ok) {
    throw new Error(`FormSubmit request failed with status ${response.status}`);
  }

  return response.json();
}

function openMailFallback({ fileName, fileUrl, downloadTime, userAgent }) {
  const subject = encodeURIComponent(`Download notification: ${fileName}`);
  const body = encodeURIComponent(
    `A file has been downloaded from the website:%0D%0A%0D%0A` +
      `File: ${fileName}%0D%0A` +
      `Open file: ${fileUrl}%0D%0A` +
      `Time: ${downloadTime}%0D%0A` +
      `User Agent: ${userAgent}%0D%0A`
  );
  window.location.href = `mailto:${adminEmail}?subject=${subject}&body=${body}`;
}

function triggerDownload(fileUrl, fileName) {
  const anchor = document.createElement('a');
  anchor.href = fileUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

function showToast(message, isError = false) {
  const toast = document.createElement('div');
  toast.className = `toast${isError ? ' error' : ''}`;
  toast.textContent = message;
  document.getElementById('toastContainer').appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 4000);
}

function showModal(message, detail) {
  const modal = document.getElementById('downloadModal');
  modal.classList.add('active');
  document.getElementById('modalMessage').textContent = message;
  document.getElementById('modalDetail').textContent = detail;
}

function updateModal(title, detail) {
  document.getElementById('downloadModal').querySelector('h3').textContent = title;
  document.getElementById('modalDetail').textContent = detail;
}

function closeModal() {
  document.getElementById('downloadModal').classList.remove('active');
}

function submitContactForm(event) {
  event.preventDefault();
  showToast('Message received. We will contact you within 24 hours.');
  event.target.reset();
}

function animateNumbers() {
  const counters = document.querySelectorAll('.stat-number');
  counters.forEach((counter) => {
    const target = Number(counter.dataset.target);
    let current = 0;
    const step = Math.max(target / 100, 1);
    const interval = setInterval(() => {
      current += step;
      if (current >= target) {
        counter.textContent = target;
        clearInterval(interval);
      } else {
        counter.textContent = Math.floor(current);
      }
    }, 20);
  });
}
