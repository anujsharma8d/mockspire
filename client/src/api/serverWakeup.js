import { toast } from "react-toastify";

const DELAY_MS = 3000;
let slowRequests = 0;
let noticeId;

export function trackServerResponse(request) {
    let slow = false;
    const timer = setTimeout(() => {
        slow = true;
        slowRequests += 1;
        if (slowRequests === 1) {
            noticeId = toast.loading("Waking up the server… This may take a few seconds.", {
                position: "bottom-center",
                role: "status",
                style: { pointerEvents: "none" }
            });
        }
    }, DELAY_MS);

    return request.finally(() => {
        clearTimeout(timer);
        if (!slow) return;

        // Only requests that crossed the delay keep the shared notice visible.
        slowRequests -= 1;
        if (slowRequests === 0) toast.dismiss(noticeId);
    });
}
