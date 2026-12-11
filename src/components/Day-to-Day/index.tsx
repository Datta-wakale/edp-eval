import { useState } from 'react';

export default function SwapImageText() {
  const [isSwapped, setIsSwapped] = useState(false);

  const handleToggle = () => {
    setIsSwapped((prev) => !prev);
  }

  return (
    <div style={{ maxWidth: '700px', margin: '20px auto' }}>
      {/* Row container for image and text */}
      <div
        style={{
          display: 'flex',
          flexDirection: isSwapped ? 'row-reverse' : 'row',
          alignItems: 'center',
          gap: '20px',
        }}
      >
        <img
          src="https://placeholder.com"
          alt="Sample visual"
          style={{ width: '250px', height: '160px', objectFit: 'cover' }}
        />
        <div>
          <h3>Sample Heading</h3>
          <p>
            This text starts on the right and moves to the left when you click
            the button below.
          </p>
        </div>
      </div>

      {/* Button placed below the image + text row */}
      <div style={{ marginTop: '16px' }}>
        <button onClick={handleToggle} style={{ padding: '10px 20px', fontSize: '16px' }}>
          {isSwapped ? 'Move Text to Right' : 'Move Text to Left'}
        </button>
      </div>
    </div>
  );
}
