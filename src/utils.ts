export const once = <R>(f: () => R) => {
    let called = false;
    return () => {
        if (!called) {
            called = true;
            return f();
        }
    };
};
