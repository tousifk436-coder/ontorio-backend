const API_URL = 'http://localhost:5000/api';

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Update active form
        document.querySelectorAll('.form-container').forEach(f => f.classList.remove('active'));
        document.getElementById(`${tab}-form`).classList.add('active');
    });
});

// Certificate Form Submission
document.getElementById('certificateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        name: formData.get('name'),
        listening: parseInt(formData.get('listening')),
        speaking: parseInt(formData.get('speaking')),
        reading: parseInt(formData.get('reading')),
        writing: parseInt(formData.get('writing')),
        code: formData.get('code'),
        completionDate: formData.get('completionDate')
    };
    
    try {
        const response = await fetch(`${API_URL}/certificates`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage('Certificate submitted successfully!', 'success');
            e.target.reset();
            document.getElementById('code').value = 'AIC';
        } else {
            showMessage('Error: ' + result.error, 'error');
        }
    } catch (error) {
        showMessage('Error submitting certificate: ' + error.message, 'error');
    }
});

// Transcript Form Submission
document.getElementById('transcriptForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        surname: formData.get('surname'),
        givenName: formData.get('givenName'),
        oenMin: formData.get('oenMin'),
        studentNumber: formData.get('studentNumber'),
        gender: formData.get('gender'),
        dateOfIssue: formData.get('dateOfIssue'),
        dob: {
            year: formData.get('dobYear'),
            month: formData.get('dobMonth'),
            day: formData.get('dobDay')
        }
    };
    
    try {
        const response = await fetch(`${API_URL}/transcripts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage('Transcript submitted successfully!', 'success');
            e.target.reset();
            document.getElementById('studentNumber').value = 'AIC-';
        } else {
            showMessage('Error: ' + result.error, 'error');
        }
    } catch (error) {
        showMessage('Error submitting transcript: ' + error.message, 'error');
    }
});

function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    
    setTimeout(() => {
        messageDiv.className = 'message';
    }, 5000);
}

// Auto-format code field (AIC + 3 numbers)
document.getElementById('code').addEventListener('input', (e) => {
    let value = e.target.value.toUpperCase();
    
    // Keep only AIC and numbers
    if (!value.startsWith('AIC')) {
        value = 'AIC' + value.replace(/\D/g, '');
    } else {
        value = 'AIC' + value.substring(3).replace(/\D/g, '');
    }
    
    // Limit to AIC + 3 digits
    if (value.length > 6) {
        value = value.substring(0, 6);
    }
    
    e.target.value = value;
});

// Auto-format student number field (AIC- + numbers)
document.getElementById('studentNumber').addEventListener('input', (e) => {
    let value = e.target.value.toUpperCase();
    
    // Keep only AIC- and numbers
    if (!value.startsWith('AIC-')) {
        value = 'AIC-' + value.replace(/[^0-9]/g, '');
    } else {
        value = 'AIC-' + value.substring(4).replace(/[^0-9]/g, '');
    }
    
    e.target.value = value;
});
