const API_URL = 'http://localhost:5000/api';
let currentPreviewData = null;
let currentPreviewType = null;

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Update active section
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.getElementById(`${tab}-section`).classList.add('active');
        
        // Load data
        if (tab === 'certificates') {
            loadCertificates();
        } else {
            loadTranscripts();
        }
    });
});

// Load certificates
async function loadCertificates() {
    const tbody = document.getElementById('certificates-tbody');
    tbody.innerHTML = '<tr><td colspan="9" class="loading">Loading...</td></tr>';
    
    try {
        const response = await fetch(`${API_URL}/certificates`);
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
            tbody.innerHTML = result.data.map(cert => `
                <tr>
                    <td>${cert.name}</td>
                    <td>${cert.listening}</td>
                    <td>${cert.speaking}</td>
                    <td>${cert.reading}</td>
                    <td>${cert.writing}</td>
                    <td>${cert.code}</td>
                    <td>${cert.completionDate}</td>
                    <td>${new Date(cert.createdAt).toLocaleString()}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-info" onclick="previewCertificate('${cert._id}')">Preview</button>
                            <button class="btn btn-danger" onclick="deleteCertificate('${cert._id}')">Delete</button>
                        </div>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="9" class="loading">No certificates found</td></tr>';
        }
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="9" class="loading">Error loading certificates</td></tr>';
        showMessage('Error loading certificates: ' + error.message, 'error');
    }
}

// Load transcripts
async function loadTranscripts() {
    const tbody = document.getElementById('transcripts-tbody');
    tbody.innerHTML = '<tr><td colspan="9" class="loading">Loading...</td></tr>';
    
    try {
        const response = await fetch(`${API_URL}/transcripts`);
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
            tbody.innerHTML = result.data.map(trans => `
                <tr>
                    <td>${trans.surname}</td>
                    <td>${trans.givenName}</td>
                    <td>${trans.oenMin}</td>
                    <td>${trans.studentNumber}</td>
                    <td>${trans.gender}</td>
                    <td>${trans.dob.year}-${trans.dob.month}-${trans.dob.day}</td>
                    <td>${trans.dateOfIssue}</td>
                    <td>${new Date(trans.createdAt).toLocaleString()}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-info" onclick="previewTranscript('${trans._id}')">Preview</button>
                            <button class="btn btn-danger" onclick="deleteTranscript('${trans._id}')">Delete</button>
                        </div>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="9" class="loading">No transcripts found</td></tr>';
        }
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="9" class="loading">Error loading transcripts</td></tr>';
        showMessage('Error loading transcripts: ' + error.message, 'error');
    }
}

// Preview certificate
async function previewCertificate(id) {
    try {
        const response = await fetch(`${API_URL}/certificates/${id}`);
        const result = await response.json();
        
        if (result.success) {
            currentPreviewData = result.data;
            currentPreviewType = 'certificate';
            
            const previewContent = document.getElementById('preview-content');
            previewContent.innerHTML = generateCertificateHTML(result.data);
            
            document.getElementById('preview-modal').style.display = 'block';
        }
    } catch (error) {
        showMessage('Error loading certificate: ' + error.message, 'error');
    }
}

// Preview transcript
async function previewTranscript(id) {
    try {
        const response = await fetch(`${API_URL}/transcripts/${id}`);
        const result = await response.json();
        
        if (result.success) {
            currentPreviewData = result.data;
            currentPreviewType = 'transcript';
            
            const previewContent = document.getElementById('preview-content');
            previewContent.innerHTML = generateTranscriptHTML(result.data);
            
            document.getElementById('preview-modal').style.display = 'block';
        }
    } catch (error) {
        showMessage('Error loading transcript: ' + error.message, 'error');
    }
}

// Delete certificate
async function deleteCertificate(id) {
    if (!confirm('Are you sure you want to delete this certificate?')) return;
    
    try {
        const response = await fetch(`${API_URL}/certificates/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage('Certificate deleted successfully', 'success');
            loadCertificates();
        } else {
            showMessage('Error: ' + result.error, 'error');
        }
    } catch (error) {
        showMessage('Error deleting certificate: ' + error.message, 'error');
    }
}

// Delete transcript
async function deleteTranscript(id) {
    if (!confirm('Are you sure you want to delete this transcript?')) return;
    
    try {
        const response = await fetch(`${API_URL}/transcripts/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage('Transcript deleted successfully', 'success');
            loadTranscripts();
        } else {
            showMessage('Error: ' + result.error, 'error');
        }
    } catch (error) {
        showMessage('Error deleting transcript: ' + error.message, 'error');
    }
}

// Generate Certificate HTML (simplified preview)
function generateCertificateHTML(data) {
    return `
        <div style="border: 3px solid #2b2b2b; padding: 40px; background: white; max-width: 1000px; margin: 0 auto;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="font-size: 36px; margin-bottom: 10px;">Ashwood International Collegiate</h1>
                <p style="font-size: 20px;">BSID# 667900</p>
                <p style="font-size: 18px;">1893 Baseline Road, Ottawa, ON, K2C 0C7</p>
            </div>
            
            <div style="text-align: center; margin: 40px 0;">
                <h2 style="font-size: 28px; letter-spacing: 2px;">PROUDLY PRESENTED TO</h2>
                <h1 style="font-size: 32px; font-weight: bold; margin: 20px 0;">${data.name}</h1>
            </div>
            
            <p style="font-size: 20px; text-align: center; margin: 30px 0;">
                Through participation in language training, this person has demonstrated achievement of these Canadian Language Benchmarks:
            </p>
            
            <div style="display: flex; justify-content: space-around; margin: 40px 0;">
                <div style="text-align: center;">
                    <div style="font-size: 28px; font-weight: bold;">${data.listening}</div>
                    <div style="border-top: 3px solid #222; margin: 5px 0;"></div>
                    <div style="font-size: 22px;">Listening</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 28px; font-weight: bold;">${data.speaking}</div>
                    <div style="border-top: 3px solid #222; margin: 5px 0;"></div>
                    <div style="font-size: 22px;">Speaking</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 28px; font-weight: bold;">${data.reading}</div>
                    <div style="border-top: 3px solid #222; margin: 5px 0;"></div>
                    <div style="font-size: 22px;">Reading</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 28px; font-weight: bold;">${data.writing}</div>
                    <div style="border-top: 3px solid #222; margin: 5px 0;"></div>
                    <div style="font-size: 22px;">Writing</div>
                </div>
            </div>
            
            <div style="margin-top: 40px;">
                <p style="font-size: 20px;">Classes provided by Ashwood International Collegiate Ottawa. <span style="margin-left: 20px;">Course: ESLDO</span></p>
                <p style="font-size: 22px; margin-top: 10px;">Code: ${data.code}</p>
            </div>
            
            <div style="display: flex; justify-content: space-between; margin-top: 60px;">
                <div>
                    <div style="border-bottom: 2px solid #000; width: 200px; margin-bottom: 10px;"></div>
                    <p style="font-size: 14px; letter-spacing: 1px;">PRINCIPAL</p>
                </div>
                <div>
                    <p style="font-size: 22px;">${data.completionDate}</p>
                    <p style="font-size: 14px; letter-spacing: 1px; margin-top: 10px;">COMPLETION DATE</p>
                </div>
            </div>
        </div>
    `;
}

// Generate Transcript HTML (simplified preview)
function generateTranscriptHTML(data) {
    return `
        <div style="border: 4px solid #111; padding: 30px; background: white; max-width: 1100px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="text-align: center; margin-bottom: 20px;">
                <h1 style="font-size: 20px; font-weight: bold;">ONTARIO STUDENT TRANSCRIPT</h1>
                <p style="text-align: right; font-size: 14px;">Date of issue - ${data.dateOfIssue}</p>
            </div>
            
            <div style="border: 4px solid #111; padding: 15px; margin: 20px 0;">
                <div style="display: flex; justify-content: space-between; flex-wrap: wrap;">
                    <div style="margin: 10px;">
                        <strong style="font-size: 10px;">Surname</strong>
                        <p style="font-size: 16px; font-weight: bold;">${data.surname}</p>
                    </div>
                    <div style="margin: 10px;">
                        <strong style="font-size: 10px;">Given Name</strong>
                        <p style="font-size: 14px; font-weight: bold;">${data.givenName}</p>
                    </div>
                    <div style="margin: 10px;">
                        <strong style="font-size: 10px;">OEN/MIN</strong>
                        <p style="font-size: 16px; font-weight: bold;">${data.oenMin}</p>
                    </div>
                    <div style="margin: 10px;">
                        <strong style="font-size: 10px;">Student Number</strong>
                        <p style="font-size: 16px; font-weight: bold;">${data.studentNumber}</p>
                    </div>
                    <div style="margin: 10px;">
                        <strong style="font-size: 10px;">Gender</strong>
                        <p style="font-size: 16px; font-weight: bold;">${data.gender}</p>
                    </div>
                    <div style="margin: 10px;">
                        <strong style="font-size: 10px;">Date of Birth</strong>
                        <p style="font-size: 16px; font-weight: bold;">${data.dob.year}/${data.dob.month}/${data.dob.day}</p>
                    </div>
                </div>
            </div>
            
            <div style="border: 4px solid #111; border-top: none; padding: 15px;">
                <p style="font-size: 10px; margin-bottom: 5px;">Name of District School Board / School Authority</p>
                <p style="font-size: 14px; font-weight: bold;">Ottawa District School Board</p>
                <p style="font-size: 14px; margin-top: 10px;"><strong>Number:</strong> BSID 667900</p>
                <p style="font-size: 14px;"><strong>Name of School:</strong> Ashwood International Collegiate School</p>
            </div>
            
            <div style="margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 5px;">
                <h3 style="text-align: center; color: #667eea;">Preview Mode</h3>
                <p style="text-align: center; margin-top: 10px;">This is a simplified preview. The full transcript template will be used for PDF generation.</p>
            </div>
        </div>
    `;
}

// Download PDF function
function downloadPDF() {
    alert('PDF download functionality requires the React template to be integrated with a PDF generation library like html2pdf or puppeteer on the backend. The certificate/transcript will be generated using the original React template with the data filled in.');
}

// Modal close functionality
document.querySelector('.close').addEventListener('click', () => {
    document.getElementById('preview-modal').style.display = 'none';
});

window.addEventListener('click', (e) => {
    const modal = document.getElementById('preview-modal');
    if (e.target === modal) {
        modal.style.display = 'none';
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

// Load initial data
loadCertificates();
