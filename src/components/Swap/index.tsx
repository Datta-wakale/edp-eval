
import { useState } from 'react';
import './Swap.css';

export default function Swap() {
    const [swap, setSwap] = useState(false);

    return (
        <>
            <div className={`wrapper ${swap ? 'reverse' : ''}`}>
                <div>
                    <img src="/image.jpg" alt="Sample" />
                </div>

                <div>
                    <p>Swap the text with image</p>
                </div>
            </div>

            <button onClick={() => setSwap(prev => !prev)}>
                Swap
            </button>
        </>
    );
}
