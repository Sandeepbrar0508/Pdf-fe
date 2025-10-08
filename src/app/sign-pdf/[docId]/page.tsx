"use client";

import React, { useEffect } from "react";
import SignEditor from "@/components/SignEditor";

type ParamsType = {
    docId?: string;
    params?: {
        docId?: string;
    };
};
export default function SignEditorPage({ params }: any) {
    useEffect(() => {
        // Warn user if they try to leave or navigate away (browser tab or refresh)
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = '';
        };
        window.addEventListener('beforeunload', handleBeforeUnload);

        // For in-app navigation (e.g., clicking nav tabs or links)
        const handleClick = (e: MouseEvent) => {
            let target = e.target as HTMLElement | null;
            while (target && target.tagName !== 'A') {
                target = target.parentElement;
            }
            if (target && target.tagName === 'A') {
                // Optionally, check for same origin or specific nav classes
                if (!window.location.pathname.startsWith('/sign-pdf/')) {
                    return; // Don't block if not in editor
                }
                const confirmLeave = window.confirm('If you leave, your current content will be lost. Are you sure?');
                if (!confirmLeave) {
                    e.preventDefault();
                }
            }
        };
        document.addEventListener('click', handleClick, true);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            document.removeEventListener('click', handleClick, true);
        };
    }, []);
    const unwrappedParams = React.use(params) as ParamsType;
    const docId = unwrappedParams?.docId || (unwrappedParams?.params && unwrappedParams.params.docId);
    return (
        <section className="common-bg pt-[40px]">
            <div className="container">
                
                <SignEditor downloadUrl={`${process.env.NEXT_PUBLIC_BACKEND_API_URL}/api/fetch-pdf/${docId}`} />
            </div>
        </section>
    );
}
