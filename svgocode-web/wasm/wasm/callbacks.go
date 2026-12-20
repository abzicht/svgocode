/**
 * Copyright (C) 2026 Abzicht (https://github.com/abzicht)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

package wasm

import (
	"encoding/json"
	"fmt"
	"strings"
	"syscall/js"

	"github.com/abzicht/svgocode/svgocode/conf"
)

type JsonStatus string

const (
	S_SUCCESS = JsonStatus("success")
	S_ERROR   = JsonStatus("error")
)

type result struct {
	Status JsonStatus `json:"status"`
	Error  string     `json:"error,omitempty"`
	Gcode  string     `json:"gcode,omitempty"`
}

var plotterConfig *conf.PlotterConfig

type ConfigID string

const (
	SYM_CONFIG_DEFAULT = ConfigID("default")
)

type ConfigManager map[ConfigID]*conf.PlotterConfig

var configs ConfigManager = ConfigManager{
	SYM_CONFIG_DEFAULT: conf.PlotterConfigLongerLK5ProDefault(),
}

// Compile and register a turing machine. Machine is named after mainFile which
// is also the file that must hold the machine's entrypoint.
func setConfig(files js.Value, configID ConfigID, configStr string) (out result) {
	defer func() {
		if recovered := recover(); recovered != nil {
			out = result{Status: S_ERROR, Error: fmt.Sprint(recovered)}
		}
	}()

	if nil == configs {
		configs = make(ConfigManager, 1)
	}
	config, err := conf.InitPlotterConfig(strings.NewReader(configStr))
	if err != nil {
		return result{Status: S_ERROR, Error: err.Error()}
	}

	configs[configID] = config
	return result{
		Status: S_SUCCESS,
	}
}

// Function that is to be registered in global JavaScript.
func SvgocodeSetConfig(_ js.Value, args []js.Value) any {
	if len(args) < 3 {
		return fmt.Sprintf(`{"status":"%s","error":"Missing Configuration."}`, S_ERROR)
	}
	configID := ConfigID(args[1].String())
	configStr := args[2].String()
	result, err := json.Marshal(setConfig(args[0], configID, configStr))
	if err != nil {
		return fmt.Sprintf(`{"status":"%s","error":"Failed to encode result."}`, S_ERROR)
	}
	return string(result)
}

// } } }
