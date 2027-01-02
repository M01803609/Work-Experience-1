const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');

// Record when the form is loaded
const formLoadTime = Date.now();

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  statusEl.textContent = '';
  statusEl.className = 'form-status';

  const data = Object.fromEntries(new FormData(form));

  // Honeypot check
  const honeypotTriggered = data.website && data.website.trim() !== '';

  // Submission time check (under 3 seconds)
  const submissionTooFast = (Date.now() - formLoadTime) < 3000;

  // Fake success for suspected bots
  if (honeypotTriggered || submissionTooFast) {
    form.reset();

    statusEl.textContent = "Thanks, we'll be in touch within one business day1.";
    statusEl.classList.add('form-status--success');

    button.disabled = false;
    return; // No backend request
  }

  try {
    const response = await fetch('/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!result.ok) {
      throw new Error(result.error || 'Something went wrong.');
    }

    form.reset();
    statusEl.textContent = "Thanks, we'll be in touch within one business day.";
    statusEl.classList.add('form-status--success');
  } catch (error) {
    statusEl.textContent = error.message || 'Something went wrong. Please email hello@calicomedia.co instead.';
    statusEl.classList.add('form-status--error');
  } finally {
    button.disabled = false;
  }
});
