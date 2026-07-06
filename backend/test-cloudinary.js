const cloudinary = require('cloudinary').v2;

// Configure Cloudinary with inline credentials
cloudinary.config({
  cloud_name: 'v97biaoi',           // ← replace this
  api_key: '727922757196225',      // ← replace this
  api_secret: 'SwgbeD_IBFUhKq49PCv0gnxsyZ4' // ← replace this
});

async function testCloudinary() {
  try {
    console.log('Step 1: Uploading a sample image...');
    
    // Upload a sample image from Cloudinary's demo domain
    const uploadResult = await cloudinary.uploader.upload(
      'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg',
      {
        folder: 'travel-journal-test',
        public_id: 'test-upload-' + Date.now()
      }
    );
    
    console.log('\n✓ Upload successful!');
    console.log('Secure URL:', uploadResult.secure_url);
    console.log('Public ID:', uploadResult.public_id);
    
    // Get image details
    console.log('\nStep 2: Fetching image metadata...');
    const resource = await cloudinary.api.resource(uploadResult.public_id);
    
    console.log('\n✓ Image metadata:');
    console.log('Width:', resource.width, 'px');
    console.log('Height:', resource.height, 'px');
    console.log('Format:', resource.format);
    console.log('File size:', resource.bytes, 'bytes');
    
    // Transform the image with f_auto and q_auto
    // f_auto: automatically selects the best format (webp, avif, etc.) for the browser
    // q_auto: automatically adjusts quality to maintain visual quality while reducing file size
    console.log('\nStep 3: Generating transformed image...');
    const transformedUrl = cloudinary.url(uploadResult.public_id, {
      transformation: [
        { fetch_format: 'auto', quality: 'auto' }
      ]
    });
    
    console.log('\n✓ Done! Click link below to see optimized version of the image. Check the size and the format.');
    console.log('Transformed URL:', transformedUrl);
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testCloudinary();
