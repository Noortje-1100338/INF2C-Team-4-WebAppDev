import { useLayoutEffect, useState, type RefObject } from "react";
/**
 * Houdt een wrappende lijst op 1 rij.
 * Krimpt de container tot de rij -> zodat geen ruimte achter blijft
 * Items wat niet past knipt de css weg 

*/

function useFirstRowFit(containerRef: RefObject<HTMLElement | null>, itemCount: number) {
    const [count, setCount] = useState(itemCount);

    useLayoutEffect(() => {
        const container = containerRef.current;
        const parent = container?.parentElement;
        if (!container || !parent) return;

        function measure() {
            container!.style.width = ""

            const children = Array.from(container!.children) as HTMLElement[];
            if (children.length === 0) {
                setCount(0);
                return;
            }

            const firstRowTop = children[0].offsetTop;
            const firstRow = children.filter((child) => child.offsetTop === firstRowTop);
            const last = firstRow[firstRow.length - 1];

            const rowWidth = last.getBoundingClientRect().right - container!.getBoundingClientRect().left;
            container!.style.width = `${Math.ceil(rowWidth)}px`;
            setCount(firstRow.length);
        }

        measure();

        const observer = new ResizeObserver(measure);
        observer.observe(parent);

        return () => observer.disconnect();
    }, [containerRef, itemCount]);

    return count;
}

export default useFirstRowFit;