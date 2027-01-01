import React from "react";

export const NoneTile = (props) => {
    let {children} = props
    return <p className="dimmed">
        {
            children ?? 'None.'
        }
    </p>
}
