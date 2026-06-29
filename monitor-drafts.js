// Simple monitoring script to track draft generation
// Usage: node monitor-drafts.js [topicId]

const http = require('http');

const BASE_URL = 'http://localhost:3000';

async function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const req = http.get(`${BASE_URL}${path}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    });
    req.on('error', reject);
  });
}

async function monitorDraft(topicId) {
  console.log(`🔍 Monitoring draft generation for topic ${topicId}...\n`);

  try {
    // Step 1: Generate draft
    console.log('📤 Generating draft...');
    const generateResponse = await makeRequest(`/topics/${topicId}/generate`);
    console.log('✅ Draft queued:', JSON.stringify(generateResponse, null, 2));
    
    const jobId = generateResponse.jobId;
    
    // Step 2: Monitor queue status
    console.log('\n📊 Queue status:');
    const queueStatus = await makeRequest('/queue/status');
    console.log(JSON.stringify(queueStatus, null, 2));

    // Step 3: Poll for completion
    console.log('\n⏳ Waiting for completion...');
    let attempts = 0;
    const maxAttempts = 30; // 30 * 2 seconds = 1 minute max
    
    while (attempts < maxAttempts) {
      attempts++;
      
      // Check job status
      const jobStatus = await makeRequest(`/queue/job/${jobId}`);
      console.log(`🔄 Attempt ${attempts}: Job status = ${jobStatus.status}`);
      
      // Check draft status
      const drafts = await makeRequest(`/drafts/topic/${topicId}`);
      if (drafts.length > 0) {
        const latestDraft = drafts[0];
        console.log(`📄 Draft status: ${latestDraft.status}`);
        
        if (latestDraft.status === 'COMPLETED') {
          console.log('\n🎉 Draft generation completed!');
          console.log('📝 Content preview:', latestDraft.content.substring(0, 200) + '...');
          console.log(`📄 Full draft available at: GET /drafts/${latestDraft.id}`);
          return;
        } else if (latestDraft.status === 'FAILED') {
          console.log('\n❌ Draft generation failed!');
          console.log('Check server logs for details');
          return;
        }
      }
      
      // Wait 2 seconds before next check
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    console.log('\n⏰ Timeout - Draft generation is taking longer than expected');
    console.log('📊 Current queue status:');
    const finalQueueStatus = await makeRequest('/queue/status');
    console.log(JSON.stringify(finalQueueStatus, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Get topic ID from command line or use default
const topicId = process.argv[2] || '1';
monitorDraft(topicId);
