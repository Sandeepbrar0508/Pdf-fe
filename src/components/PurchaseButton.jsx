import axios from 'axios';
import Link from 'next/link';


const PurchaseButton = ({ upgrade = false }) => {
    return (
        <Link href="/purchase-plans">
            <button
                className={`btn btn-primary text-nowrap`}
            >
                {upgrade ? 'Upgrade Subscription' : 'Buy Subscription'}
            </button>
        </Link>
    )
}

export default PurchaseButton
